import {test,expect} from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("beta renders its own shell, theme, six scroll scenes and real destination links",async({page},info)=>{
 await page.goto("/bg/beta");await page.waitForLoadState("networkidle");
 await expect(page.locator('.beta-preview')).toHaveAttribute('data-theme','dark');
 await expect(page.locator('.site-header')).toBeHidden();
 await expect(page.getByRole('heading',{level:1})).toContainText('Градът оживява');
 await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content',/noindex/);
 await page.screenshot({path:`screenshots/beta/${info.project.name}-hero.png`,scale:'css'});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.getByRole('button',{name:'Светла тема',exact:true}).click();await expect(page.locator('.beta-preview')).toHaveAttribute('data-theme','light');
 await page.getByRole('button',{name:'Тъмна тема',exact:true}).click();
 const loop=page.locator('#bp-loop');
 for(let i=0;i<6;i++){
  await loop.evaluate((node,i)=>scrollTo({top:node.getBoundingClientRect().top+scrollY+(node.clientHeight-innerHeight)*(i+.2)/6,behavior:'instant'}),i);
  await expect(loop.locator('.bp-beat-track li[aria-current="step"]')).toContainText(['Сканирай','Открий','Наблизо','Продължи','Запази','И утре'][i]);
  await expect(loop.locator('.bp-beat-layers>[aria-hidden="false"]')).toHaveCount(1);
 }
 await expect(loop.getByRole('button',{name:'Запази за офлайн',exact:true})).toBeAttached();
 await loop.evaluate(node=>scrollTo({top:node.getBoundingClientRect().top+scrollY+(node.clientHeight-innerHeight)*.55,behavior:'instant'}));
 await expect(loop.getByRole('link',{name:/Google Maps/})).toHaveAttribute('href',/google.com\/maps\/dir/);
 const memory=page.locator('#bp-memory');const count=await memory.locator('li').count();await memory.getByRole('button',{name:/Премахни:/}).first().click();await expect(memory.locator('li')).toHaveCount(count-1);await memory.getByRole('button',{name:'Възстанови местата'}).click();await expect(memory.locator('li')).toHaveCount(count);
 await page.getByRole('button',{name:'С маршрут',exact:true}).click();await expect(page.locator('.bp-option-cards article[data-selected="true"]')).toContainText('Разходка');
 await page.locator('.bp-gallery').scrollIntoViewIfNeeded();await page.screenshot({path:`screenshots/beta/${info.project.name}-gallery.png`,scale:'css'});
});
test("beta is bilingual, respects reduced motion and has no serious accessibility failures",async({page},info)=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/en/beta');await page.waitForLoadState('networkidle');
 await expect(page.getByRole('heading',{level:1})).toContainText('A city comes alive');
 await expect(page.locator('.beta-preview')).toHaveAttribute('data-motion','false');
 await expect(page.locator('.bp-beat-layers [inert]')).toHaveCount(0);
 if(info.project.name==='desktop'){
  const results=await new AxeBuilder({page}).include('.beta-preview').withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();expect(results.violations.filter(v=>v.impact==='serious'||v.impact==='critical').map(v=>({id:v.id,nodes:v.nodes.map(n=>({target:n.target,reason:n.failureSummary}))}))).toEqual([]);
 }
 const menu=page.getByRole('button',{name:'Menu',exact:true});if(await menu.isVisible()){await menu.click();await expect(page.locator('.bp-mobile-menu')).toBeVisible();await page.locator('.bp-mobile-menu').getByRole('link',{name:'How it works',exact:true}).click();await expect(page.locator('.bp-mobile-menu')).toHaveCount(0);}
});
