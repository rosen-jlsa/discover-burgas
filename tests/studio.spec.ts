import {test,expect} from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("discovery studio books open real records, search, filter and close accessibly",async({page},testInfo)=>{
 await page.goto("/bg/preview");
 await expect(page.getByRole("heading",{level:1})).toContainText("БУРГАС");
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.screenshot({path:`screenshots/studio/${testInfo.project.name}-hero.png`});
 const library=page.locator("#ds-library");await library.scrollIntoViewIfNeeded();
 await library.getByRole("button",{name:"Спри движението"}).click();
 await expect(library.getByRole("button",{name:"Пусни движението"})).toHaveAttribute("aria-pressed","true");
 await library.locator(".ds-carousel-window").scrollIntoViewIfNeeded();
 await library.locator(".ds-carousel-window").screenshot({path:`screenshots/studio/${testInfo.project.name}-carousel.png`});
 await library.locator(".ds-orbit-book").first().click();
 await expect(page.getByRole("dialog")).toBeVisible();
 await page.keyboard.press("Escape");
 await library.getByRole("searchbox").fill("Fabric");
 await expect(library.locator(".ds-book")).toHaveCount(1);
 await library.locator(".ds-book").click();
 await expect(page.getByRole("dialog")).toBeVisible();
 await expect(page.getByRole("dialog").getByRole("heading")).toContainText("Fabric");
 await expect(page.getByRole("dialog").getByRole("link",{name:/Google Maps/})).toHaveAttribute("href",/google.com\/maps\/search/);
 await page.keyboard.press("Escape");await expect(page.getByRole("dialog")).not.toBeVisible();
 await expect(library.locator(".ds-book")).toBeFocused();
 await library.getByRole("searchbox").fill("not-a-real-record");
 await expect(library.getByRole("heading",{name:"Няма намерени места"})).toBeVisible();
 await library.getByRole("button",{name:"Покажи всички"}).click();
 await library.getByRole("combobox").selectOption("place");
 expect(await library.locator(".ds-book").count()).toBeGreaterThan(6);
 await library.locator(".ds-book").first().click();
 await expect(page.getByRole("dialog").getByRole("link",{name:/Прочети историята/})).toHaveAttribute("href",/\/bg\/places\//);
 await page.getByRole("button",{name:"Затвори",exact:true}).click();
 await library.getByRole("searchbox").scrollIntoViewIfNeeded();
 await page.screenshot({path:`screenshots/studio/${testInfo.project.name}-books.png`});
 const audit=await new AxeBuilder({page}).include(".discovery-studio").withTags(["wcag2a","wcag2aa","wcag21aa"]).analyze();
 expect(audit.violations.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)}))).toEqual([]);
});

test("English preview and reduced motion remain usable",async({page})=>{
 await page.emulateMedia({reducedMotion:"reduce"});await page.goto("/en/preview");
 await expect(page.getByRole("heading",{level:1})).toContainText("BURGAS");
 expect(await page.locator(".ds-books li").first().evaluate(el=>getComputedStyle(el).animationName)).toBe("none");
 await expect(page.locator(".ds-qr img")).toHaveAttribute("src",/api\/qr\/archaeological-museum/);
});
