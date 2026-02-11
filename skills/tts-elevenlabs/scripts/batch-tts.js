#!/usr/bin/env node
/**
 * ElevenLabs TTS — バッチ処理
 * Usage: node batch-tts.js --input dialogue.json [--output parts/] [--concurrency 3] [--indices 5,12,25]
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

function parseArgs() {
  const args = { concurrency: 3 };
  const argv = process.argv.slice(2);
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--input" && argv[i + 1]) {
      args.input = argv[++i];
    } else if (argv[i] === "--output" && argv[i + 1]) {
      args.output = argv[++i];
    } else if (argv[i] === "--concurrency" && argv[i + 1]) {
      args.concurrency = parseInt(argv[++i], 10);
    } else if (argv[i] === "--indices" && argv[i + 1]) {
      args.indices = argv[++i].split(",").map((s) => parseInt(s.trim(), 10));
    }
  }
  return args;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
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
        const retryAfter = parseInt(res.headers["retry-after"] || "10", 10);
        console.warn(`  Rate limited. Retrying after ${retryAfter}s...`);
        setTimeout(() => {
          generateSpeech(text, voiceId, outputPath).then(resolve).catch(reject);
        }, retryAfter * 1000);
        return;
      }

      if (res.statusCode !== 200) {
        let respBody = "";
        res.on("data", (chunk) => { respBody += chunk; });
        res.on("end", () => {
          reject(new Error(`API error ${res.statusCode}: ${respBody}`));
        });
        return;
      }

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

// Extract narration texts from dialogue.json
function extractNarrations(dialogue) {
  const narrations = [];
  for (const segment of dialogue.segments) {
    if (segment.type === "narration") {
      narrations.push({
        text: segment.text,
        speaker: segment.speaker || dialogue.navigatorId || "narrator",
        sectionId: segment.sectionId,
      });
    } else if (segment.type === "comic") {
      // Comic segments get a single narrationBefore entry if present
      if (segment.narrationBefore) {
        narrations.push({
          text: segment.narrationBefore,
          speaker: dialogue.navigatorId || "narrator",
          sectionId: segment.sectionId,
        });
      }
    }
  }
  return narrations;
}

// Run tasks with concurrency limit
async function runWithConcurrency(tasks, concurrency) {
  const results = [];
  let index = 0;

  async function worker() {
    while (index < tasks.length) {
      const currentIndex = index++;
      try {
        const result = await tasks[currentIndex]();
        results[currentIndex] = { success: true, result };
      } catch (err) {
        results[currentIndex] = { success: false, error: err.message };
      }
      // Wait between requests to avoid rate limiting
      await sleep(500);
    }
  }

  const workers = [];
  for (let i = 0; i < Math.min(concurrency, tasks.length); i++) {
    workers.push(worker());
  }
  await Promise.all(workers);

  return results;
}

async function main() {
  const args = parseArgs();

  if (!args.input) {
    console.error("Usage: node batch-tts.js --input dialogue.json [--output parts/] [--concurrency 3] [--indices 5,12,25]");
    process.exit(1);
  }

  const inputPath = path.resolve(args.input);
  if (!fs.existsSync(inputPath)) {
    console.error(`File not found: ${inputPath}`);
    process.exit(1);
  }

  const dialogue = JSON.parse(fs.readFileSync(inputPath, "utf-8"));
  const narrations = extractNarrations(dialogue);
  const outputDir = path.resolve(args.output || "parts");

  console.log(`=== ElevenLabs Batch TTS ===`);
  console.log(`Input:       ${inputPath}`);
  console.log(`Output dir:  ${outputDir}`);
  console.log(`Narrations:  ${narrations.length}`);
  console.log(`Concurrency: ${args.concurrency}`);

  // Filter by indices if specified
  let indicesToProcess = narrations.map((_, i) => i);
  if (args.indices) {
    indicesToProcess = args.indices.filter((i) => i >= 0 && i < narrations.length);
    console.log(`Indices:     ${indicesToProcess.join(", ")}`);
  }

  console.log(`Processing:  ${indicesToProcess.length} segments\n`);

  const tasks = indicesToProcess.map((i) => {
    return async () => {
      const narration = narrations[i];
      const paddedIndex = String(i + 1).padStart(3, "0");
      const speakerKey = narration.speaker;
      const voiceConfig = voices[speakerKey] || voices.narrator;
      const outputFile = path.join(outputDir, `${paddedIndex}_${speakerKey.replace(/[^a-zA-Z0-9-]/g, "_")}.mp3`);

      console.log(`  [${paddedIndex}] ${narration.text.substring(0, 40)}...`);

      await generateSpeech(narration.text, voiceConfig.voice_id, outputFile);
      return outputFile;
    };
  });

  const results = await runWithConcurrency(tasks, args.concurrency);

  // Summary
  const succeeded = results.filter((r) => r.success).length;
  const failed = results.filter((r) => !r.success);

  console.log(`\n=== Summary ===`);
  console.log(`Success: ${succeeded}/${results.length}`);
  if (failed.length > 0) {
    console.log(`Failed:  ${failed.length}`);
    failed.forEach((f, i) => {
      const originalIndex = indicesToProcess[results.indexOf(f)];
      console.error(`  [${originalIndex}] ${f.error}`);
    });
    console.log(`\nRetry failed segments with: --indices ${failed.map((_, i) => indicesToProcess[results.indexOf(failed[i])]).join(",")}`);
  }

  process.exit(failed.length > 0 ? 1 : 0);
}

main();
