import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("discovery card flips, opens details, restores focus and retains language context", async ({ page }, info) => {
  await page.goto("/bg/preview#ds-library");
  const card = page.locator(".discovery-card").first();
  await card.scrollIntoViewIfNeeded();
  await card.locator(".card-reveal").click();
  await expect(card).toHaveAttribute("data-flipped", "true");
  await expect(card.locator(".card-turn-back")).toBeFocused();
  await page.screenshot({ path: `screenshots/cards/${info.project.name}-flipped.png` });
  await card.getByRole("button", { name: "Виж мястото", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByRole("dialog").getByRole("link", { name: /Прочети историята/ })).toHaveAttribute("href", /\/bg\/places\//);
  await page.keyboard.press("Escape");
  await expect(card.getByRole("button", { name: "Виж мястото", exact: true })).toBeFocused();
  await card.getByRole("button", { name: "Обърни към снимката" }).click();
  await expect(card.locator(".card-reveal")).toBeFocused();
  await expect(card).toHaveAttribute("data-flipped", "false");
  await page.getByRole("searchbox").fill("Fabric");
  await page.getByRole("link", { name: "Switch to English" }).click();
  await expect(page).toHaveURL(/\/en\/preview\?q=Fabric#ds-library/);
  await expect(page.getByRole("searchbox")).toHaveValue("Fabric");
});

test("cards use accessible HTML without WebGL and respect reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en/preview#ds-library");
  expect(await page.locator(".discovery-card").count()).toBeGreaterThan(20);
  await expect(page.locator("canvas")).toHaveCount(0);
  const card = page.locator(".discovery-card").first();
  await card.scrollIntoViewIfNeeded();
  await card.locator(".card-reveal").click();
  expect(await card.locator(".discovery-card-inner").evaluate(el => parseFloat(getComputedStyle(el).transitionDuration))).toBeLessThan(.001);
  const audit = await new AxeBuilder({ page }).include(".discovery-deck").analyze();
  expect(audit.violations.filter(v => ["serious", "critical"].includes(v.impact || ""))).toEqual([]);
});

test("arrows and keyboard scroll the stationary card deck without opening", async ({ page }, info) => {
  await page.goto("/bg/preview#ds-library");
  const track = page.locator(".deck-track");
  await track.scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: "Следващи места", exact: true }).click();
  await expect.poll(() => track.evaluate(el => el.scrollLeft)).toBeGreaterThan(100);
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await track.focus(); await page.keyboard.press("ArrowRight");
  await expect.poll(() => track.evaluate(el => el.scrollLeft)).toBeGreaterThan(200);
  await page.screenshot({ path: `screenshots/cards/${info.project.name}-deck.png` });
});

test("shared map, place, route and venue pages fit the screen and keep the new navigation", async ({
  page,
}) => {
  for (const path of [
    "map",
    "places/archaeological-museum",
    "routes/burgas-centre-stories",
    "eat",
    "stay",
    "venues/marrakesh-beach-club",
  ]) {
    const response = await page.goto(`/bg/${path}`);
    expect(response?.status()).toBe(200);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await expect(page.locator(".site-header .brand")).toHaveAttribute(
      "href",
      "/bg",
    );
  }
});

test("custom category controls, empty results and venue detail work without maps keys", async ({
  page,
}) => {
  await page.goto("/bg/preview#ds-library");
  await page.getByRole("searchbox").fill("no-such-place-zz");
  await expect(
    page.getByRole("heading", { name: "Няма намерени места" }),
  ).toBeVisible();
  await page.getByRole("searchbox").fill("");
  await page.locator(".library-filters summary").click();
  await page.getByRole("button", { name: "Летни барове", exact: true }).click();
  await expect(page.locator(".ds-count")).toContainText("1 място");
  await page
    .getByRole("button", { name: "Фотографски списък", exact: true })
    .click();
  await page
    .getByRole("button", {
      name: /Marrakesh Beach Bar & Club/,
    })
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page
    .getByRole("dialog")
    .getByRole("link", { name: /Виж заведението/ })
    .click();
  await expect(page).toHaveURL(/\/bg\/venues\/marrakesh-beach-club/);
  await expect(page.getByText("Плажен обект.", { exact: false })).toBeVisible();
});

test("shared language switch retains map query and QR remembers the locale", async ({
  page,
}) => {
  await page.goto("/bg/map?q=музей&category=museums");
  await page.getByRole("link", { name: "Switch to English" }).click();
  await expect(page).toHaveURL(/\/en\/map\?/);
  expect(new URL(page.url()).searchParams.get("q")).toBe("музей");
  await page.goto("/places/archaeological-museum");
  await expect(page).toHaveURL(/\/en\/places\/archaeological-museum/);
});

test("landscape and accessibility remain usable", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto("/bg/preview");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/bg/preview#ds-library");
  const results = await new AxeBuilder({ page })
    .include("#ds-library")
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(
    results.violations.map((v) => ({
      id: v.id,
      nodes: v.nodes.map((n) => n.target),
    })),
  ).toEqual([]);
});
