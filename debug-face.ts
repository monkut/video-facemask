import { chromium } from "playwright";

async function debugFaceDetection() {
  const browser = await chromium.launch({
    headless: false,
  });

  // Grant camera permission
  const context = await browser.newContext({
    permissions: ["camera"],
  });
  const page = await context.newPage();

  // Collect all console messages
  page.on("console", (msg) => {
    const text = msg.text();
    // Log mask-related messages
    if (
      text.includes("FaceMaskApp") ||
      text.includes("useMaskImage") ||
      text.includes("CanvasRenderer") ||
      text.includes("drawMaskOnFace") ||
      text.includes("FaceDetector") ||
      text.includes("Error") ||
      text.includes("error")
    ) {
      console.log(`[CONSOLE] ${text}`);
    }
  });

  page.on("pageerror", (err) => {
    console.log(`[PAGE ERROR] ${err.message}`);
  });

  console.log("Navigating to http://localhost:5173...");
  await page.goto("http://localhost:5173", { waitUntil: "networkidle" });

  // Wait for app to initialize
  console.log("Waiting for app to initialize...");
  await page.waitForTimeout(5000);

  // Check if Start Camera button exists and click it
  const startButton = page.getByRole("button", { name: "Start Camera" });
  if (await startButton.isVisible({ timeout: 5000 }).catch(() => false)) {
    console.log("Clicking Start Camera button...");
    await startButton.click();
    console.log("Waiting for camera to start...");
    await page.waitForTimeout(5000);
  }

  // Try clicking a mask button
  console.log("Looking for mask buttons...");
  const catButton = page.getByRole("button", { name: "Cat" });
  if (await catButton.isVisible({ timeout: 5000 }).catch(() => false)) {
    console.log("Clicking Cat mask button...");
    await catButton.click();
    console.log("Waiting for mask to load...");
    await page.waitForTimeout(3000);
  } else {
    console.log("Cat mask button not found");
    // Check what buttons are available
    const buttons = await page.getByRole("button").all();
    console.log("Available buttons:", buttons.length);
    for (const btn of buttons) {
      const text = await btn.textContent();
      console.log("  Button:", text);
    }
  }

  console.log("Waiting a bit more to observe...");
  await page.waitForTimeout(5000);

  console.log("Done, closing browser...");
  await browser.close();
}

debugFaceDetection().catch(console.error);
