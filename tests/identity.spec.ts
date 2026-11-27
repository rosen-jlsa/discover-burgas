import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

for (const path of [
  "preview",
  "map",
  "eat",
  "stay",
  "story",
  "demo",
  "places/archaeological-museum",
  "venues/marrakesh-beach-club",
  "routes/burgas-centre-stories",
]) {
  test(`shared identity: ${path}`, async ({ page }, info) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`/bg/${path}`);
    await page.evaluate(() => document.fonts.ready);
    const header = page.locator(".experience-header:visible");
    await expect(header).toHaveCount(1);
    await expect(header.locator(".experience-brand")).toHaveAttribute(
      "href",
      "/bg/preview",
    );
    await expect(page.locator(".experience-footer:visible")).toHaveCount(1);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({
      path: `screenshots/identity/${info.project.name}-${path.split("/")[0]}.png`,
    });
    const audit = await new AxeBuilder({ page }).analyze();
    expect(
      audit.violations.filter((v) =>
        ["serious", "critical"].includes(v.impact || ""),
      ),
    ).toEqual([]);
    await page.screenshot({
      path: `screenshots/identity/${info.project.name}-${path.split("/")[0]}.png`,
    });
  });
}
