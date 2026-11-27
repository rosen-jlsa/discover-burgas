import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("utility pages and missing-place state retain readable shared controls", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const path of [
    "report",
    "privacy",
    "sources",
    "install",
    "places/no-such-place",
  ]) {
    const response = await page.goto(`/bg/${path}`);
    expect(response?.status()).toBe(path.startsWith("places/") ? 404 : 200);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    const results = await new AxeBuilder({ page }).analyze();
    expect(
      results.violations.filter((v) =>
        ["serious", "critical"].includes(v.impact || ""),
      ),
      path,
    ).toEqual([]);
  }
});
