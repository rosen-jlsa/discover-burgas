import { test, expect } from "@playwright/test";

test("report receipt appears immediately and failed submission restores the draft", async ({ page }) => {
  let release!: () => void;
  const delayed = new Promise<void>(resolve => { release = resolve; });
  const keys: string[] = [];
  await page.route("**/api/reports", async route => {
    keys.push(route.request().headers()["idempotency-key"]);
    if (keys.length === 1) {
      await delayed;
      await route.fulfill({ status: 503, json: { error: "Unavailable" } });
    } else await route.fulfill({ status: 201, json: { id: "test" } });
  });
  await page.goto("/en/report");
  const message = page.getByLabel("Describe what happened");
  await message.fill("A report with a recoverable failure.");
  await page.getByRole("button", { name: "Send report" }).click();
  await expect(page.getByRole("status")).toContainText("Awaiting confirmation");
  await expect(message).toBeHidden();
  release();
  await expect(page.getByRole("status")).toContainText("could not be sent");
  await expect(message).toHaveValue("A report with a recoverable failure.");
  await page.getByRole("button", { name: "Send report" }).click();
  await expect(page.getByRole("status")).toContainText("ready for review");
  expect(keys[0]).toBe(keys[1]);
  await expect(message).toHaveValue("");
});

test("catalogue and gallery photos use native lazy loading", async ({ page }) => {
  await page.goto("/bg");
  const photos = page.locator(".sb-place-image img");
  expect(await photos.count()).toBeGreaterThan(0);
  for (const image of await photos.all()) await expect(image).toHaveAttribute("loading", "lazy");
  await page.goto("/bg/places/archaeological-museum");
  for (const image of await page.locator(".landmark-gallery-frame img").all()) await expect(image).toHaveAttribute("loading", "lazy");
});
