#!/usr/bin/env node
/**
 * ElevenLabs TTS — 単一テキスト生成
 * Usage: node generate.js --text "テキスト" --output output.mp3 [--voice narrator]
 */

const fs = require("fs");
const path = require("path");
const https = require("https");

// .env から API キーを読み込み
function loadEnv() {
  const envPaths = [
    path.join(process.cwd(), ".env"),
    path.join(process.env.HOME || "", ".env"),
    path.join(process.env.HOME || "", "remotion-training-video", ".env"),
  ];
  for (const envPath of envPaths) {
    if (fs.existsSync(envPath)) {
      const content = fs.readFileSync(envPath, "utf-8");
      for (const line of content.split("\n")) {
        const match = line.match(/^([^#=]+)=(.*)$/);
        if (match) {
          const key = match[1].trim();
          const value = match[2].trim().replace(/^["']|["']$/g, "");
          if (!process.env[key]) {
            process.env[key] = value;
          }
        }
      }
    }
  }
}

loadEnv();

// voices.json 読み込み
const voicesPath = path.join(__dirname, "..", "config", "voices.json");
const voices = JSON.parse(fs.readFileSync(voicesPath, "utf-8"));

// コマンドライン引数パース
function parseArgs() {
  const args = {};
  const argv = process.argv.slice(2);
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--text" && argv[i + 1]) {
      args.text = argv[++i];
    } else if (argv[i] === "--output" && argv[i + 1]) {
      args.output = argv[++i];
    } else if (argv[i] === "--voice" && argv[i + 1]) {
      args.voice = argv[++i];
    }
  }
  return args;
}

function generateSpeech(text, voiceId, outputPath) {
  return new Promise((resolve, reject) => {
    const apiKey = process.env.ELEVENLABS_API_KEY;
    if (!apiKey) {
      reject(new Error("ELEVENLABS_API_KEY is not set. Add it to .env file."));
      return;
    }

    const body = JSON.stringify({
      text,
      model_id: "eleven_v3",
      voice_settings: {
        stability: 0.5,
        similarity_boost: 0.8,
      },
    });

    const options = {
      hostname: "api.elevenlabs.io",
      port: 443,
      path: `/v1/text-to-speech/${voiceId}`,
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "xi-api-key": apiKey,
        Accept: "audio/mpeg",
      },
    };

    const req = https.request(options, (res) => {
      if (res.statusCode === 429) {
        // Rate limited
        const retryAfter = parseInt(res.headers["retry-after"] || "5", 10);
        console.warn(`Rate limited. Retrying after ${retryAfter}s...`);
        setTimeout(() => {
          generateSpeech(text, voiceId, outputPath).then(resolve).catch(reject);
        }, retryAfter * 1000);
        return;
      }

      if (res.statusCode !== 200) {
        let body = "";
        res.on("data", (chunk) => { body += chunk; });
        res.on("end", () => {
          reject(new Error(`API error ${res.statusCode}: ${body}`));
        });
        return;
      }

      // Ensure output directory exists
      const dir = path.dirname(outputPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      const fileStream = fs.createWriteStream(outputPath);
      res.pipe(fileStream);
      fileStream.on("finish", () => {
        fileStream.close();
        resolve(outputPath);
      });
      fileStream.on("error", reject);
    });

    req.on("error", reject);
    req.write(body);
    req.end();
  });
}

async function main() {
  const args = parseArgs();

  if (!args.text) {
    console.error("Usage: node generate.js --text \"テキスト\" --output output.mp3 [--voice narrator]");
    process.exit(1);
  }

  const voiceKey = args.voice || "narrator";
  const voiceConfig = voices[voiceKey];
  if (!voiceConfig) {
    console.error(`Unknown voice: ${voiceKey}. Available: ${Object.keys(voices).join(", ")}`);
    process.exit(1);
  }

  const outputPath = path.resolve(args.output || "output.mp3");

  console.log(`Generating speech...`);
  console.log(`  Voice: ${voiceConfig.name} (${voiceKey})`);
  console.log(`  Text: ${args.text.substring(0, 50)}${args.text.length > 50 ? "..." : ""}`);
  console.log(`  Output: ${outputPath}`);

  try {
    await generateSpeech(args.text, voiceConfig.voice_id, outputPath);
    console.log(`Done: ${outputPath}`);
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }
}

main();
