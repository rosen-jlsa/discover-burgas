import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("new gallery loads full photographs with source links and fits the screen", async ({ page }, info) => {
  await page.goto("/bg/places/archaeological-museum");
  const gallery = page.locator(".landmark-gallery");
  await gallery.scrollIntoViewIfNeeded();
  await expect(gallery.locator("figure")).toHaveCount(2);
  for (const image of await gallery.locator("img").all()) {
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
  }
  await expect(gallery.getByRole("link", { name: "Оригинал и лиценз" }).first()).toHaveAttribute("href", /commons.wikimedia.org/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const audit = await new AxeBuilder({ page }).include(".landmark-gallery").analyze();
  expect(audit.violations.filter(v => ["serious", "critical"].includes(v.impact || ""))).toEqual([]);
  await page.screenshot({ path: `screenshots/photography/${info.project.name}-gallery.png` });
});

test("discovery cards use the new photographs and preserve their detail actions", async ({ page }, info) => {
  await page.goto("/bg#ds-library");
  await page.getByRole("searchbox").fill("Акве Калиде");
  const card = page.locator(".discovery-card");
  await expect(card).toHaveCount(1);
  await card.scrollIntoViewIfNeeded();
  await expect(card.locator("img")).toHaveAttribute("src", /editorial/);
  await expect.poll(() => card.locator("img").evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
  await page.screenshot({ path: `screenshots/photography/${info.project.name}-card.png` });
  await card.locator(".card-reveal").click();
  await card.getByRole("button", { name: "Виж мястото", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByRole("dialog").getByRole("link", { name: /Прочети историята/ })).toHaveAttribute("href", "/bg/places/aquae-calidae");
});
