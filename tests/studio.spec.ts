import {test,expect} from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("discovery studio books open real records, search, filter and close accessibly",async({page},testInfo)=>{
 await page.goto("/bg/preview");
 await expect(page.getByRole("heading",{level:1})).toContainText("БУРГАС");
 await page.locator(".ds-billboard-scene").evaluate(el=>Promise.all(el.getAnimations().map(animation=>animation.finished)));
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.screenshot({path:`screenshots/studio/${testInfo.project.name}-hero.png`});
 const library=page.locator("#ds-library");await library.scrollIntoViewIfNeeded();
 await library.getByRole("button",{name:"Спри движението"}).click();
 await expect(library.getByRole("button",{name:"Пусни движението"})).toHaveAttribute("aria-pressed","true");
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

test("visible motion runs on arrival and scroll advances the pinned scenes",async({page})=>{
 await page.emulateMedia({reducedMotion:"no-preference"});await page.goto("/bg/preview");
 const root=page.locator(".discovery-studio");await expect(root).toHaveAttribute("data-motion","on");
 await page.locator(".ds-billboard-scene").evaluate(el=>Promise.all(el.getAnimations().map(animation=>animation.finished)));
 const floating=page.locator(".ds-billboard-float");
 const start=await floating.evaluate(el=>getComputedStyle(el).transform);
 await expect.poll(()=>floating.evaluate(el=>getComputedStyle(el).transform)).not.toBe(start);
 const board=page.locator(".ds-billboard");const initial=await board.evaluate(el=>getComputedStyle(el).transform);
 await page.locator(".ds-opening").evaluate(el=>window.scrollTo(0,el.getBoundingClientRect().top+scrollY+(el.clientHeight-innerHeight)*.5));
 await expect.poll(()=>page.locator(".ds-opening").evaluate(el=>Number(getComputedStyle(el).getPropertyValue("--scene")))).toBeGreaterThan(.45);
 expect(await board.evaluate(el=>getComputedStyle(el).transform)).not.toBe(initial);
 expect(Math.abs((await page.locator(".ds-opening-stage").boundingBox())!.y)).toBeLessThan(3);
 await page.locator(".ds-chapters").evaluate(el=>window.scrollTo(0,el.getBoundingClientRect().top+scrollY+(el.clientHeight-innerHeight)*.6));
 await expect.poll(()=>page.locator(".ds-chapters").evaluate(el=>Number(getComputedStyle(el).getPropertyValue("--scene")))).toBeGreaterThan(.55);
 const moved=await page.locator(".ds-chapters-rail").evaluate(el=>new DOMMatrix(getComputedStyle(el).transform).m41);
 expect(moved).toBeLessThan(-100);
 await page.getByRole("button",{name:"Спри анимациите",exact:false}).click();
 await expect(root).toHaveAttribute("data-motion","off");
 await expect(page.getByRole("button",{name:"Пусни анимациите",exact:false})).toHaveAttribute("aria-pressed","false");
 const book=page.locator(".ds-book").first();await book.scrollIntoViewIfNeeded();await book.click();
 await expect(page.getByRole("dialog")).toBeVisible();
 expect(await page.getByRole("dialog").evaluate(el=>getComputedStyle(el).opacity)).toBe("1");
});

test("English preview and reduced motion remain usable",async({page})=>{
 await page.emulateMedia({reducedMotion:"reduce"});await page.goto("/en/preview");
 await expect(page.getByRole("heading",{level:1})).toContainText("BURGAS");
 expect(await page.locator(".ds-books li").first().evaluate(el=>getComputedStyle(el).animationName)).toBe("none");
 await expect(page.locator(".ds-qr img")).toHaveAttribute("src",/api\/qr\/archaeological-museum/);
});

test("scroll opens the cover, reveals a real place and the shelf drifts with pause",async({page},testInfo)=>{
 await page.emulateMedia({reducedMotion:"no-preference"});await page.goto("/bg/preview");
 await expect(page.locator(".discovery-studio")).toHaveAttribute("data-motion","on");
 await page.locator(".ds-opening").evaluate(el=>window.scrollTo({top:el.getBoundingClientRect().top+scrollY+(el.clientHeight-innerHeight)*.24,behavior:"instant"}));
 const firstPage=page.locator(".sb-front").first();
 await expect.poll(()=>firstPage.evaluate(el=>(el as HTMLElement).inert)).toBe(false);
 await expect(firstPage.getByRole("link",{name:/Виж мястото/})).toHaveAttribute("href",/\/bg\/places\//);
 await page.screenshot({path:`screenshots/studio/${testInfo.project.name}-book-open.png`});
 await page.locator(".ds-opening").evaluate(el=>window.scrollTo({top:el.getBoundingClientRect().top+scrollY+(el.clientHeight-innerHeight)*.46,behavior:"instant"}));
 await expect.poll(()=>page.locator(".sb-leaf-0").evaluate(el=>(el as HTMLElement).style.getPropertyValue("--depth"))).toBe("2px");
 await page.screenshot({path:`screenshots/studio/${testInfo.project.name}-book-guide.png`});
 const shelf=page.locator(".ds-books");await shelf.scrollIntoViewIfNeeded();await page.mouse.move(0,0);
 await expect.poll(()=>shelf.evaluate(el=>el.scrollLeft)).toBeGreaterThan(5);
 await page.getByRole("button",{name:"Спри движението",exact:true}).click();
 await expect(page.locator(".ds-library")).toHaveAttribute("data-paused","true");
 await expect(shelf).toHaveAttribute("data-drifting","false");
 await shelf.screenshot({path:`screenshots/studio/${testInfo.project.name}-shelf.png`});
});
