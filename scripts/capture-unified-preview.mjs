import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";

// Run against a locally running production build, never a paid external API.
const origin = process.env.PREVIEW_URL || "http://localhost:3001";
const directory = "screenshots/unified";
await mkdir(directory, { recursive: true });
const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  recordVideo: {
    dir: "artifacts/unified-video",
    size: { width: 1440, height: 1000 },
  },
});
const page = await context.newPage();
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
await page.goto(`${origin}/bg/preview`);
await page.waitForTimeout(1200);
await page.screenshot({ path: `${directory}/homepage-desktop.png` });
for (const fraction of [0.25, 0.46, 0.69, 0.9]) {
  const target = await page
    .locator(".ds-opening")
    .evaluate(
      (el, f) =>
        scrollY +
        el.getBoundingClientRect().top +
        (el.clientHeight - innerHeight) * f,
      fraction,
    );
  const start = await page.evaluate(() => scrollY);
  for (let step = 1; step <= 24; step++) {
    await page.evaluate(
      (y) => scrollTo({ top: y, behavior: "instant" }),
      start + ((target - start) * step) / 24,
    );
    await page.waitForTimeout(25);
  }
}
await page.locator(".spatial-stage").scrollIntoViewIfNeeded();
await page.locator('canvas[data-renderer="threejs"]').waitFor();
await page.waitForTimeout(1800);
await page.screenshot({ path: `${directory}/library-desktop.png` });
await page
  .getByRole("button", { name: "Отвори книгата", exact: false })
  .click();
await page.getByRole("dialog").waitFor();
await page.screenshot({ path: `${directory}/opened-book.png` });
await page.keyboard.press("Escape");
await page.goto(`${origin}/bg/map`);
await page.waitForTimeout(1400);
await page.screenshot({ path: `${directory}/map-desktop.png` });
const video = page.video();
await context.close();
await video.saveAs(`${directory}/walkthrough.webm`);

const mobile = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 1,
  isMobile: true,
  hasTouch: true,
});
const phone = await mobile.newPage();
await phone.addInitScript(() => {
  window.__webglDrawCalls = 0;
  for (const type of [
    window.WebGLRenderingContext,
    window.WebGL2RenderingContext,
  ]) {
    if (!type) continue;
    for (const method of [
      "drawElements",
      "drawArrays",
      "drawElementsInstanced",
      "drawArraysInstanced",
    ]) {
      const original = type.prototype[method];
      if (!original) continue;
      type.prototype[method] = function (...args) {
        window.__webglDrawCalls++;
        return original.apply(this, args);
      };
    }
  }
});
const cdp = await mobile.newCDPSession(phone);
await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
await phone.goto(`${origin}/bg/preview`);
await phone.screenshot({ path: `${directory}/homepage-mobile.png` });
await phone.locator(".spatial-stage").scrollIntoViewIfNeeded();
await phone.locator('canvas[data-renderer="threejs"]').waitFor();
await phone
  .getByRole("button", { name: "Спри движението", exact: true })
  .click();
await phone.locator(".spatial-stage").scrollIntoViewIfNeeded();
await phone.waitForTimeout(2500);
const before = await phone.evaluate(() => window.__webglDrawCalls);
await phone.waitForTimeout(1000);
const idleDrawCalls = await phone.evaluate(
  (previous) => window.__webglDrawCalls - previous,
  before,
);
const frames = phone.evaluate(
  () =>
    new Promise((resolve) => {
      const intervals = [];
      let previous = performance.now();
      const frame = (now) => {
        intervals.push(now - previous);
        previous = now;
        if (intervals.length < 90) requestAnimationFrame(frame);
        else resolve(intervals);
      };
      requestAnimationFrame(frame);
    }),
);
await phone
  .getByRole("button", { name: "Следващи книги", exact: true })
  .click();
const intervals = (await frames).slice(1).sort((a, b) => a - b);
await phone.locator(".spatial-stage").scrollIntoViewIfNeeded();
await phone.waitForTimeout(1000);
await phone.screenshot({ path: `${directory}/library-mobile.png` });
await phone.evaluate(() => scrollTo(0, 0));
await phone.waitForTimeout(1200);
const offscreenBefore = await phone.evaluate(() => window.__webglDrawCalls);
await phone.waitForTimeout(1000);
const offscreenDrawCalls = await phone.evaluate(
  (previous) => window.__webglDrawCalls - previous,
  offscreenBefore,
);
const measurements = {
  recordedAt: new Date().toISOString(),
  browser: await browser.version(),
  viewport: "390×844",
  cpuSlowdown: 4,
  method:
    "Chromium emulation on this host; requestAnimationFrame intervals during one shelf transition, not physical-device FPS or GPU time.",
  medianFrameIntervalMs: intervals[Math.floor(intervals.length * 0.5)],
  p95FrameIntervalMs: intervals[Math.floor(intervals.length * 0.95)],
  pausedIdleDrawCallsPerSecond: idleDrawCalls,
  offscreenDrawCallsPerSecond: offscreenDrawCalls,
  desktopPageErrors: errors,
};
await writeFile(
  `${directory}/performance.json`,
  JSON.stringify(measurements, null, 2) + "\n",
);
await phone.goto(`${origin}/bg/map`);
await phone.waitForTimeout(1200);
await phone.screenshot({ path: `${directory}/map-mobile.png` });
await mobile.close();
await browser.close();
console.log(JSON.stringify(measurements, null, 2));
if (errors.length) process.exitCode = 1;
