#!/usr/bin/env node
/**
 * NanoBanana Pro (Gemini 3 Pro Image) — DXセミナー用スライド画像生成
 * Usage: node scripts/generate-images.mjs
 */

import { GoogleGenAI } from "@google/genai";
import fs from "node:fs";
import path from "node:path";

// .env 読み込み
function loadEnv() {
  const envPath = path.join(process.cwd(), ".env");
  if (fs.existsSync(envPath)) {
    for (const line of fs.readFileSync(envPath, "utf-8").split("\n")) {
      const match = line.match(/^([^#=]+)=(.*)$/);
      if (match) {
        const key = match[1].trim();
        const value = match[2].trim().replace(/^["']|["']$/g, "");
        if (!process.env[key]) process.env[key] = value;
      }
    }
  }
}
loadEnv();

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.error("GEMINI_API_KEY is not set in .env");
  process.exit(1);
}

const ai = new GoogleGenAI({ apiKey });
const outputDir = path.join(process.cwd(), "public", "images");
fs.mkdirSync(outputDir, { recursive: true });

// 生成する画像一覧
const IMAGE_PROMPTS = [
  {
    filename: "dx-challenge.png",
    prompt: "A clean, modern flat illustration for a corporate training presentation slide. Show a young Japanese office worker at a desk surrounded by floating digital icons (cloud, data chart, AI brain, code symbols). The style is friendly and professional, using blue (#2563EB) and green (#10B981) color scheme. White background. 16:9 aspect ratio. No text in the image."
  },
  {
    filename: "dx-academy-logo.png",
    prompt: "A modern, minimal logo design for 'DX Seminar' - a digital transformation education program. Use geometric shapes with gradient from blue (#2563EB) to green (#10B981). Clean white background. The logo should look professional and tech-forward, incorporating a subtle graduation cap or learning symbol merged with digital/data elements. Square format, suitable as a brand mark."
  },
  {
    filename: "avatar-staff.png",
    prompt: "A friendly 3D anime chibi-style portrait of a young Japanese male office worker in his 20s. He wears a white dress shirt with dark tie. Short neat black hair, warm brown eyes. Slightly nervous but eager expression. Clean simple background. Portrait format, head and shoulders only. Cute anime style similar to Pixar-meets-anime aesthetic."
  },
  {
    filename: "avatar-manager.png",
    prompt: "A confident 3D anime chibi-style portrait of a Japanese male office manager in his 30s. He wears a dark suit jacket. Slightly longer styled black hair, sharp eyes with a mentor-like expression. Professional and approachable. Clean simple background. Portrait format, head and shoulders only. Cute anime style similar to Pixar-meets-anime aesthetic."
  },
  {
    filename: "lms-screenshot.png",
    prompt: "A mockup screenshot of a modern Learning Management System (LMS) web application for DX training. Show a dashboard with: progress bars, video lesson thumbnails, a chapter list sidebar, and a chat support widget. Use a clean UI design with blue (#2563EB) accent color. Professional SaaS-style interface. 16:9 aspect ratio. The text should be in Japanese katakana/hiragana style placeholder blocks."
  },
  {
    filename: "logo-python.png",
    prompt: "The Python programming language official logo - two intertwined snakes in blue and yellow on a white background. Clean vector-style rendering. Square format, centered."
  },
  {
    filename: "logo-chatgpt.png",
    prompt: "A clean icon representing ChatGPT / AI chatbot. A stylized speech bubble with a brain or neural network pattern inside, in green (#10A37F) color. White background. Square format, icon style."
  },
  {
    filename: "logo-notion.png",
    prompt: "A clean icon representing Notion productivity app. A minimalist black and white icon showing a document or page symbol. White background. Square format, icon style."
  },
  {
    filename: "logo-powerbi.png",
    prompt: "A clean icon representing Power BI data analytics. A bar chart icon with yellow, orange and red gradient bars. White background. Square format, icon style."
  },
  {
    filename: "logo-zapier.png",
    prompt: "A clean icon representing workflow automation (like Zapier). An orange lightning bolt or connection symbol. White background. Square format, icon style."
  },
  {
    filename: "logo-tableau.png",
    prompt: "A clean icon representing data visualization (like Tableau). Colorful abstract chart marks in blue, orange, and red. White background. Square format, icon style."
  }
];

async function generateImage(prompt, filename) {
  const outputPath = path.join(outputDir, filename);

  // Skip if already exists and is larger than placeholder (>10KB)
  if (fs.existsSync(outputPath)) {
    const stat = fs.statSync(outputPath);
    if (stat.size > 10000) {
      console.log(`  ⏭️  Skip (already exists): ${filename}`);
      return;
    }
  }

  console.log(`  🎨 Generating: ${filename}`);
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-image-preview",
      contents: prompt,
      config: {
        responseModalities: ["TEXT", "IMAGE"],
      },
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        const buffer = Buffer.from(part.inlineData.data, "base64");
        fs.writeFileSync(outputPath, buffer);
        console.log(`  ✅ Saved: ${filename} (${(buffer.length / 1024).toFixed(1)}KB)`);
        return;
      }
    }
    console.warn(`  ⚠️  No image in response for: ${filename}`);
  } catch (err) {
    console.error(`  ❌ Error generating ${filename}: ${err.message}`);
  }
}

async function main() {
  console.log("=== NanoBanana Pro Image Generation ===");
  console.log(`Output: ${outputDir}`);
  console.log(`Images: ${IMAGE_PROMPTS.length}\n`);

  for (const item of IMAGE_PROMPTS) {
    await generateImage(item.prompt, item.filename);
    // Small delay to avoid rate limits
    await new Promise((r) => setTimeout(r, 2000));
  }

  console.log("\n=== Done ===");
}

main();
