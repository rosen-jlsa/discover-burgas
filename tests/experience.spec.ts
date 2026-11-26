import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("real Three.js shelf opens a volume, restores focus and retains language context", async ({
  page,
}, info) => {
  await page.goto("/bg/preview#ds-library");
  const library = page.locator("#ds-library");
  await library.scrollIntoViewIfNeeded();
  await expect(page.locator('canvas[data-renderer="threejs"]')).toBeVisible({
    timeout: 20000,
  });
  await page
    .getByRole("button", { name: "Спри движението", exact: true })
    .click();
  await page.locator(".spatial-stage").scrollIntoViewIfNeeded();
  await page.screenshot({
    path: `screenshots/unified/${info.project.name}-3d.png`,
  });
  await page
    .getByRole("button", { name: "Отвори книгата", exact: false })
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(
    page.getByRole("dialog").getByRole("link", { name: /Прочети историята/ }),
  ).toHaveAttribute("href", /\/bg\/places\//);
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("button", { name: "Отвори книгата", exact: false }),
  ).toBeFocused();
  await page.getByRole("searchbox").fill("Fabric");
  await page.getByRole("link", { name: "Switch to English" }).click();
  await expect(page).toHaveURL(/\/en\/preview\?q=Fabric#ds-library/);
  await expect(page.getByRole("searchbox")).toHaveValue("Fabric");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("WebGL context loss and reduced motion expose the complete photographic list", async ({
  page,
}) => {
  await page.goto("/bg/preview#ds-library");
  await page.locator("#ds-library").scrollIntoViewIfNeeded();
  const canvas = page.locator('canvas[data-renderer="threejs"]');
  await expect(canvas).toBeVisible({ timeout: 20000 });
  await canvas.evaluate((el) =>
    el.dispatchEvent(new Event("webglcontextlost", { cancelable: true })),
  );
  await expect(page.locator(".spatial-list")).toBeVisible();
  expect(await page.locator(".spatial-list li").count()).toBeGreaterThan(20);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en/preview#ds-library");
  await expect(page.locator(".spatial-list")).toBeVisible();
  await expect(page.locator("canvas")).toHaveCount(0);
});

test("dragging selects without opening and arrows advance the shelf", async ({
  page,
}) => {
  await page.goto("/bg/preview#ds-library");
  const stage = page.locator(".spatial-stage");
  await stage.scrollIntoViewIfNeeded();
  await expect(page.locator('canvas[data-renderer="threejs"]')).toBeVisible({
    timeout: 20000,
  });
  await page
    .getByRole("button", { name: "Спри движението", exact: true })
    .click();
  await stage.scrollIntoViewIfNeeded();
  const box = (await stage.boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.65, box.y + box.height * 0.5);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.35, box.y + box.height * 0.5, {
    steps: 10,
  });
  await page.mouse.up();
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await expect(page.locator(".spatial-library")).toHaveAttribute(
    "data-index",
    "3",
  );
  await page
    .getByRole("button", { name: "Следващи книги", exact: true })
    .click();
  await expect(page.locator(".spatial-library")).toHaveAttribute(
    "data-index",
    "4",
  );
});

test("shared map, place, route and venue pages fit the screen and keep the new navigation", async ({
  page,
}, info) => {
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
      "/bg/preview",
    );
    await page.screenshot({
      path: `screenshots/unified/${info.project.name}-${path.split("/")[0]}.png`,
    });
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
  await expect(page.locator(".ds-count")).toContainText("1 книга");
  await page
    .getByRole("button", { name: "Фотографски списък", exact: true })
    .click();
  await page
    .getByRole("button", {
      name: "Отвори Marrakesh Beach Bar & Club",
      exact: true,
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
