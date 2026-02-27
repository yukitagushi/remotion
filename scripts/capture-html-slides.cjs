/**
 * Capture each slide from the HTML presentation as a 1920×1080 PNG screenshot.
 * Usage: node scripts/capture-html-slides.cjs
 */
const puppeteer = require("puppeteer");
const path = require("path");
const fs = require("fs");

(async () => {
  const outDir = path.join(__dirname, "..", "public", "slides");
  fs.mkdirSync(outDir, { recursive: true });

  console.log("Launching browser...");
  const browser = await puppeteer.launch({
    headless: "new",
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080 });

  const htmlPath = path.resolve(
    __dirname,
    "..",
    "output",
    "presentation.html",
  );
  console.log(`Opening: ${htmlPath}`);
  await page.goto("file://" + htmlPath, { waitUntil: "networkidle0" });

  // Wait for fonts & initial render
  await new Promise((r) => setTimeout(r, 3000));

  // Hide nav elements (dots, progress bar)
  await page.evaluate(() => {
    const navDots = document.getElementById("navDots");
    const progressBar = document.getElementById("progressBar");
    if (navDots) navDots.style.display = "none";
    if (progressBar) progressBar.style.display = "none";
  });

  const slideCount = await page.evaluate(
    () => document.querySelectorAll(".slide").length,
  );
  console.log(`Found ${slideCount} slides`);

  for (let i = 0; i < slideCount; i++) {
    // Navigate to slide and trigger animation
    await page.evaluate((idx) => {
      const slide = document.querySelectorAll(".slide")[idx];

      // Instant scroll
      slide.scrollIntoView({ behavior: "instant" });

      // Trigger CSS transition
      slide.classList.add("visible");

      // Force counter animation to final state (stats slide)
      const numbers = slide.querySelectorAll(".stat-number[data-target]");
      numbers.forEach((el) => {
        el.textContent = el.dataset.target;
      });

      // Trigger CTA decorative lines
      const ctaLines = slide.querySelectorAll(".cta-line");
      ctaLines.forEach((line) => {
        line.style.width = "min(400px, 40vw)";
      });
    }, i);

    // Wait for CSS transitions to complete (0.7s transition + buffer)
    await new Promise((r) => setTimeout(r, 2000));

    const filename = `slide_${String(i + 1).padStart(2, "0")}.png`;
    await page.screenshot({
      path: path.join(outDir, filename),
      type: "png",
    });
    console.log(`✓ Captured: ${filename}`);
  }

  await browser.close();
  console.log(`\nDone! ${slideCount} screenshots saved to public/slides/`);
})();
