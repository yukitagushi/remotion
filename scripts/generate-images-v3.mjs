#!/usr/bin/env node
/**
 * NanoBanana Pro (Gemini 3 Pro Image) — DXセミナー用スライド画像生成 v3
 * 統合シーン向け、各シーンにわかりやすいスライド画像を生成
 */

import { GoogleGenAI } from "@google/genai";
import fs from "node:fs";
import path from "node:path";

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

const IMAGE_PROMPTS = [
  {
    filename: "slide-intro-overview.png",
    prompt: "A clean, modern corporate training presentation slide illustration in 16:9 format. Show an online learning scene: a laptop screen displaying a video lecture, with floating icons of certificates, hands-on exercises, and 5 numbered lesson cards arranged in a semi-circle. A young Japanese office worker at the desk looking engaged and taking notes. Use blue (#2563EB) and green (#10B981) color scheme. White background. Friendly, professional flat illustration style. No text in the image."
  },
  {
    filename: "slide-problem-intro.png",
    prompt: "A corporate training presentation slide illustration in 16:9 format. Show a confused young Japanese office worker at a desk surrounded by floating question marks, buzzwords like 'DX', 'AI', 'Cloud' written on sticky notes around them. A colleague in the background looking judgmental with arms crossed. The mood is slightly anxious but relatable. Use soft warm colors with blue (#2563EB) accents. Clean white background. Flat illustration style. No text in the image."
  },
  {
    filename: "slide-curriculum.png",
    prompt: "A clean infographic-style corporate training presentation slide illustration in 16:9 format. Show a step-by-step learning path with 5 connected milestone markers, each with a distinct icon: lightbulb for basics, chart for data, robot for AI, gear for workshop, rocket for final project. A progress bar connects them. Show a small figure of a learner walking along the path. Blue (#2563EB) to green (#10B981) gradient path. White background. Modern flat design. No text in the image."
  },
  {
    filename: "slide-tools.png",
    prompt: "A modern corporate presentation slide illustration in 16:9 format. Show a workspace with multiple floating tool windows and applications: a spreadsheet app, a Python code editor, a chatbot interface, a project management board, and a data visualization dashboard. All arranged in an attractive 3D isometric layout. Use blue (#2563EB) and green (#10B981) accent colors. White background. Clean modern flat illustration. No text in the image."
  },
  {
    filename: "slide-differentiators.png",
    prompt: "A corporate training presentation slide illustration in 16:9 format. Show three key differentiators of a seminar: 1) A friendly instructor at a whiteboard with students raising hands, 2) A group of diverse young professionals collaborating around a table with laptops, 3) A phone showing a chat support conversation with a green checkmark. Arrange these three scenes in a triptych layout. Blue (#2563EB) and green (#10B981) accents. White background. Flat illustration style. No text in the image."
  },
  {
    filename: "slide-results-data.png",
    prompt: "A corporate training presentation slide illustration in 16:9 format. Show a large pie chart or bar chart showing 87% success rate, surrounded by happy young Japanese professionals celebrating with raised hands. Some are working on laptops showing dashboards. Include elements suggesting career growth: upward arrows, certificate badges, team collaboration. Blue (#2563EB) and green (#10B981) colors. White background. Modern flat illustration style. No text in the image."
  },
  {
    filename: "slide-learning-platform.png",
    prompt: "A corporate training presentation slide illustration in 16:9 format. Show multiple devices - a laptop, tablet, and smartphone - all displaying the same learning platform interface with video lessons, progress bars, and badges. Include visual elements suggesting flexible learning: a commuter on a train with phone, someone at a cafe with laptop, and someone at home with tablet. Show clock icons suggesting 'anytime learning'. Blue (#2563EB) accents. White background. Modern flat illustration. No text in the image."
  },
  {
    filename: "slide-cta-background.png",
    prompt: "An inspiring corporate presentation background illustration in 16:9 format. Show a bright, optimistic scene of a young Japanese professional stepping forward confidently on a path that transforms from grayscale to vibrant colors, representing digital transformation journey. Stars, sparkles, and upward arrows in the background. Gradient from blue (#2563EB) to green (#10B981) to warm yellow. Dynamic, energetic composition. Flat illustration style. No text in the image."
  }
];

async function generateImage(prompt, filename) {
  const outputPath = path.join(outputDir, filename);

  if (fs.existsSync(outputPath)) {
    const stat = fs.statSync(outputPath);
    if (stat.size > 10000) {
      console.log(`  Skip (already exists): ${filename}`);
      return;
    }
  }

  console.log(`  Generating: ${filename}`);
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
        console.log(`  Saved: ${filename} (${(buffer.length / 1024).toFixed(1)}KB)`);
        return;
      }
    }
    console.warn(`  No image in response for: ${filename}`);
  } catch (err) {
    console.error(`  Error generating ${filename}: ${err.message}`);
  }
}

async function main() {
  console.log("=== NanoBanana Pro v3 Image Generation ===");
  console.log(`Output: ${outputDir}`);
  console.log(`Images: ${IMAGE_PROMPTS.length}\n`);

  for (const item of IMAGE_PROMPTS) {
    await generateImage(item.prompt, item.filename);
    await new Promise((r) => setTimeout(r, 2000));
  }

  console.log("\n=== Done ===");
}

main();
