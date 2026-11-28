import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("Bulgarian discovery journey", async ({ page }) => {
  await page.goto("/bg");
  await expect(page.getByRole("heading", { name: /ОТКРИЙ.*ИСТОРИЯТА.*НА БУРГАС/ })).toBeVisible();
  await page.getByRole("link", { name: "Разгледай интерактивната карта" }).first().click();
  await expect(page).toHaveURL(/\/bg\/map/);
  await page.getByPlaceholder("Търси място или история…").fill("Акве");
  await expect(page.getByText("Туристически комплекс „Акве Калиде“").first()).toBeVisible();
});

test("Arena Burgas offers universal navigation choices", async ({ page }) => {
  await page.goto("/bg/places/arena-burgas");
  await expect(page.getByRole("heading", { level: 1, name: /Арена Бургас/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Google Maps/ }).first()).toHaveAttribute("href", /google\.com\/maps\/dir/);
  await expect(page.getByRole("link", { name: /Apple Maps/ }).first()).toHaveAttribute("href", /maps\.apple\.com\/directions/);
  await expect(page.getByRole("link", { name: /Waze/ }).first()).toHaveAttribute("href", /waze\.com\/ul/);
});

test("stable QR route redirects and English switch works", async ({ page }) => {
  await page.goto("/places/aquae-calidae");
  await expect(page).toHaveURL(/\/(bg|en)\/places\/aquae-calidae/);
  const currentEnglish = page.url().includes("/en/");
  await page.getByRole("link", { name: currentEnglish ? "Превключи на български" : "Switch to English" }).click();
  await expect(page).toHaveURL(new RegExp(`/${currentEnglish ? "bg" : "en"}/places/aquae-calidae`));
});

test("favorites persist without an account", async ({ page }) => {
  await page.goto("/bg/places/aquae-calidae");
  await page.getByRole("button", { name: "Запази", exact: true }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "Запазено", exact: true })).toBeVisible();
});

test("map keeps a useful fallback when geolocation is denied", async ({ page, context }) => {
  await context.clearPermissions();
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "geolocation", {
      configurable: true,
      value: { getCurrentPosition: (_success: PositionCallback, error: PositionErrorCallback) => error({ code: 1, message: "denied", PERMISSION_DENIED: 1, POSITION_UNAVAILABLE: 2, TIMEOUT: 3 } as GeolocationPositionError) },
    });
  });
  await page.goto("/bg/map");
  await page.getByRole("button", { name: "Около мен" }).click();
  await expect(page.getByRole("status")).toContainText("ръчното разглеждане");
});

test("regional discovery separates Burgas from destinations around the city", async ({ page }) => {
  await page.goto("/bg/map");
  await expect(page.getByRole("textbox", { name: "Търси", exact: true })).toBeVisible();
  if (page.viewportSize()!.width <= 700) await page.getByRole("button", { name: "Филтри", exact: true }).click();
  await page.getByRole("button", { name: "Около Бургас", exact: true }).click();
  await page.getByRole("button", { name: "Списък" }).click();
  await expect(page.getByRole("heading", { name: "Старинен Несебър" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Посетителски пристан при резерват „Ропотамо“" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Часовника" })).toHaveCount(0);
});

test("new regional landmarks keep Bulgarian and English content parity", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "One bilingual content proof is sufficient.");
  await page.goto("/bg/places/ancient-nessebar");
  await expect(page.getByRole("heading", { level: 1, name: "Старинен Несебър" })).toBeVisible();
  await expect(page.getByRole("link", { name: /UNESCO World Heritage Centre/ }).first()).toBeVisible();
  await page.goto("/en/places/sozopol-archaeological-museum");
  await expect(page.getByRole("heading", { level: 1, name: "Sozopol Archaeological Museum" })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("regional QR and excursion routes resolve", async ({ request }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "One server-side route proof is sufficient.");
  const qr = await request.get("/api/qr/pomorie-salt-museum?format=svg");
  expect(qr.ok()).toBeTruthy();
  expect(await request.get("/bg/routes/north-coast-heritage")).toBeOK();
  expect(await request.get("/en/routes/south-coast-discovery")).toBeOK();
});

test("public APIs validate locale, 404, and QR formats", async ({ request }) => {
  const paginated = await request.get("/api/places?locale=bg&page=1&pageSize=3&scope=burgas");
  expect(paginated.ok()).toBeTruthy();
  const paginatedBody = await paginated.json();
  expect(paginatedBody.items).toHaveLength(3);
  expect(paginatedBody.pagination.pageSize).toBe(3);
  const filtered = await request.get("/api/places?locale=bg&area=%D0%A6%D0%B5%D0%BD%D1%82%D1%8A%D1%80&interest=%D0%BC%D1%83%D0%B7%D0%B5%D0%B9");
  expect(filtered.ok()).toBeTruthy();
  expect((await filtered.json()).items.every((item: { area: string }) => item.area === "Център")).toBeTruthy();
  expect((await request.get("/api/places?locale=de")).status()).toBe(400);
  expect((await request.get("/api/places?unknown=value")).status()).toBe(400);
  expect((await request.get("/api/places/not-real")).status()).toBe(404);
  const nature = await request.get("/api/places?locale=en&category=nature");
  expect((await nature.json()).items.map((item: { slug: string }) => item.slug)).toContain("ropotamo-boat-pier");
  const qr = await request.get("/api/qr/aquae-calidae?format=svg");
  expect(qr.ok()).toBeTruthy(); expect(qr.headers()["content-type"]).toContain("image/svg+xml");
  const nearby = await request.get("/api/places/burgas-clock/nearby?locale=bg&limit=2&radiusKm=3");
  expect((await nearby.json()).items).toHaveLength(2);
  const walking = await request.get("/api/routes?locale=en&transportMode=WALKING");
  expect((await walking.json()).items).toHaveLength(1);
  expect((await request.get("/api/routes/burgas-centre-stories?locale=en")).ok()).toBeTruthy();
});

test("homepage has no serious automated accessibility violations", async ({ page }) => {
  await page.goto("/bg");
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations.filter((v) => ["serious", "critical"].includes(v.impact || ""))).toEqual([]);
});

test("key public pages have no serious automated accessibility violations", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "One full-page audit is sufficient in addition to responsive homepage audits.");
  for (const path of ["/bg/map", "/bg/places/aquae-calidae", "/bg/routes/burgas-centre-stories", "/bg/demo", "/bg/story", "/bg/report", "/bg/privacy"]) {
    await page.goto(path);
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations.filter((violation) => ["serious", "critical"].includes(violation.impact || "")), `Accessibility violations on ${path}`).toEqual([]);
  }
});

test("keyboard users can skip directly to the main content", async ({ page }) => {
  await page.goto("/bg");
  await page.keyboard.press("Tab");
  const skipLink = page.getByRole("link", { name: "Към основното съдържание" });
  await expect(skipLink).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main-content")).toBeFocused();
});

test("history story is localized and source-backed", async ({ page }) => {
  await page.goto("/bg/story");
  await expect(page.getByRole("heading", { level: 1, name: "Преди нас. И след нас." })).toBeVisible();
  await expect(page.getByRole("link", { name: /Историческа справка/ })).toHaveAttribute("href", /burgas\.bg/);
});

test("visitors can report an issue without an account", async ({ page }) => {
  await page.goto("/bg/report");
  await page.getByLabel("Опиши какво се случи").fill("Тестов сигнал за проверка на формуляра.");
  await page.getByRole("button", { name: "Изпрати сигнал" }).click();
  await expect(page.getByRole("status")).toContainText("Сигналът е записан");
});

test("admin health dashboard stays locked without its token", async ({ page }) => {
  await page.goto("/admin");
  await expect(page.getByRole("heading", { name: "System health" })).toBeVisible();
  await expect(page.getByLabel("Access token")).toBeVisible();
});

test("interactive phone guide explains the four-step journey", async ({ page }) => {
  await page.goto("/bg/classic");
  await page.waitForLoadState("networkidle");
  const journey=page.locator(".scroll-journey");
  const scrollToStep=async (progress:number)=>{await journey.evaluate((element,progress)=>{const top=element.getBoundingClientRect().top+window.scrollY;window.scrollTo({top:top+(element.getBoundingClientRect().height-window.innerHeight)*progress,behavior:"instant"});},progress);};
  await expect.poll(async()=>{await scrollToStep(.6);return journey.getAttribute("data-active-step");}).toBe("2");
  await expect(page.getByRole("heading", { name: "Наблизо до теб" })).toBeVisible();
  await scrollToStep(.88);
  await expect(page.getByRole("link", { name: /Google Maps/ })).toHaveAttribute("href", /google.com\/maps\/dir/);
});

test("English content declares its language and privacy terms", async ({ page }) => {
  await page.goto("/en/privacy");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("heading", { level: 1, name: "Minimal data. A clear purpose." })).toBeVisible();
  await expect(page.getByText(/target maximum of 90 days/)).toBeVisible();
});

test("sensitive routes are no-store and security headers are present", async ({ request }) => {
  const admin = await request.get("/admin");
  expect(admin.headers()["cache-control"]).toContain("no-store");
  expect(admin.headers()["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(admin.headers()["strict-transport-security"]).toContain("max-age=63072000");
  const reports = await request.get("/api/reports");
  expect(reports.status()).toBe(401);
  expect(reports.headers()["cache-control"]).toContain("no-store");
});

test("service worker never caches API responses", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "One production-browser proof is sufficient.");
  await page.goto("/bg");
  await page.evaluate(async () => { await navigator.serviceWorker.ready; await fetch("/api/health"); });
  const cachedPaths = await page.evaluate(async () => {
    const paths: string[] = [];
    for (const name of await caches.keys()) {
      for (const request of await (await caches.open(name)).keys()) paths.push(new URL(request.url).pathname);
    }
    return paths;
  });
  expect(cachedPaths.some((path) => path.startsWith("/api/") || path.startsWith("/admin"))).toBe(false);
});

test("report endpoint rejects bots and rate-limits repeated submissions", async ({ request }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "One server-side rate-limit proof is sufficient.");
  const bot = await request.post("/api/reports", { headers: { "Idempotency-Key": crypto.randomUUID() }, data: { category: "other", page: "/bg", message: "Automated invalid submission", website: "spam.example" } });
  expect(bot.status()).toBe(400);
  const headers = { "x-vercel-forwarded-for": `198.18.${Math.floor(Math.random()*256)}.${Math.floor(Math.random()*254)+1}` };
  for (let index = 0; index < 5; index += 1) {
    const accepted = await request.post("/api/reports", { headers: { ...headers, "Idempotency-Key": crypto.randomUUID() }, data: { category: "other", page: "/bg", message: `Rate limit verification report ${index}` } });
    expect(accepted.status()).toBe(201);
  }
  const limited = await request.post("/api/reports", { headers: { ...headers, "Idempotency-Key": crypto.randomUUID() }, data: { category: "other", page: "/bg", message: "Rate limit verification report blocked" } });
  expect(limited.status()).toBe(429);
  expect(limited.headers()["retry-after"]).toBe("600");
});

test("report submissions are idempotent", async ({ request }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "One server-side idempotency proof is sufficient.");
  const key = crypto.randomUUID();
  const headers = { "Idempotency-Key": key, "x-vercel-forwarded-for": "198.51.100.210" };
  const data = { category: "content", page: "/bg/story", message: "Idempotency verification report." };
  const created = await request.post("/api/reports", { headers, data });
  expect(created.status()).toBe(201);
  const replayed = await request.post("/api/reports", { headers, data });
  expect(replayed.status()).toBe(200);
  expect(replayed.headers()["idempotency-replayed"]).toBe("true");
  expect((await replayed.json()).id).toBe((await created.json()).id);
  const conflict = await request.post("/api/reports", { headers, data: { ...data, message: "A conflicting report payload." } });
  expect(conflict.status()).toBe(422);
});
