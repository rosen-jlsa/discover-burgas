import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("atlas continues the homepage theme and keeps filters and selection accessible", async ({
  page,
}, info) => {
  await page.goto("/bg/map");
  await expect(
    page.getByRole("heading", { name: "Всяка точка. Нова история." }),
  ).toBeVisible();
  await expect(page.locator(".atlas-map-studio")).toHaveCSS(
    "background-color",
    "rgb(3, 6, 22)",
  );
  await expect(
    page.getByRole("textbox", { name: "Търси", exact: true }),
  ).toBeEnabled();
  const mobile = page.viewportSize()!.width <= 760;
  if (mobile)
    await page.getByRole("button", { name: "Филтри", exact: true }).click();
  const audit = await new AxeBuilder({ page }).analyze();
  expect(
    audit.violations.filter((v) =>
      ["serious", "critical"].includes(v.impact || ""),
    ),
  ).toEqual([]);
  if (mobile)
    await page.getByRole("button", { name: "Филтри", exact: true }).click();
  await page
    .locator(".map-results .map-result")
    .filter({ hasText: "Археологически музей — Бургас" })
    .click();
  await expect(
    page
      .locator(".map-selected-card")
      .getByRole("link", { name: "История", exact: true }),
  ).toHaveAttribute("href", "/bg/places/archaeological-museum");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.evaluate(() => scrollTo(0, 0));
  await page.screenshot({
    path: `screenshots/map-studio/${info.project.name}.png`,
    fullPage: true,
  });
});
