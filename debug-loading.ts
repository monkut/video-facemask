import { chromium } from "playwright";

async function debugLoading() {
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  const page = await context.newPage();

  // Collect all console messages
  page.on("console", (msg) => {
    const text = msg.text();
    if (text.includes("FaceDetector") || text.includes("error") || text.includes("Error")) {
      console.log(`[${msg.type().toUpperCase()}] ${text}`);
    }
  });

  // Collect errors
  page.on("pageerror", (err) => {
    console.log(`[PAGE ERROR] ${err.message}`);
  });

  console.log("Navigating to http://localhost:5173...");
  await page.goto("http://localhost:5173");

  console.log("Waiting 15 seconds for initialization...");
  await page.waitForTimeout(15000);

  // Check what text is visible on screen
  const allText = await page.locator("p, div").allTextContents();
  console.log("\n=== Final page state ===");
  console.log("Text elements:", allText.filter((t) => t.trim().length > 0).slice(0, 10));

  await browser.close();
}

debugLoading().catch(console.error);
