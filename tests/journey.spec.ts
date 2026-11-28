import {test,expect,type Locator} from "@playwright/test";
async function progress(journey:Locator,value:number){
 await journey.evaluate((element,value)=>{
  const pin=element.querySelector<HTMLElement>(".phone-guide-grid")!;
  const start=element.getBoundingClientRect().top+scrollY-(parseFloat(getComputedStyle(pin).top)||0);
  window.scrollTo({top:start+(element.clientHeight-pin.offsetHeight)*value,behavior:"instant"});
 },value);
}
test("walkthrough scrubs forward and backward, keeps screens mounted and releases",async({page},info)=>{
 await page.goto("/bg/classic");await page.waitForLoadState("networkidle");const journey=page.locator(".journey-v2");
 await expect(journey).toHaveAttribute("data-enhanced","true");
 await expect(journey.locator(".journey-screen-layer")).toHaveCount(4);
 const initialHeight=await journey.evaluate(node=>node.getBoundingClientRect().height);
 await journey.locator(".phone-photo img").evaluate(node=>node.setAttribute("data-retained","yes"));
 const positions=[.05,.3,.55,.9,.55,.3,.05];const states=[0,1,2,3,2,1,0];
 for(let i=0;i<positions.length;i++){
  await progress(journey,positions[i]);await expect(journey).toHaveAttribute("data-active-step",String(states[i]));
  await expect(journey.locator('.journey-screen-layer:not([aria-hidden="true"])')).toHaveCount(1);
  const pin=await journey.locator(".phone-guide-grid").boundingBox();expect(pin!.y).toBeGreaterThanOrEqual(65);expect(pin!.y).toBeLessThan(82);
  const screen=await journey.locator('.journey-screen-layer:not([aria-hidden="true"])').boundingBox();expect(screen!.y+screen!.height).toBeLessThanOrEqual(page.viewportSize()!.height+2);
  const clipped=await journey.evaluate(node=>{const bounds=node.querySelector('.phone-screen')!.getBoundingClientRect();return [...node.querySelectorAll('.journey-screen-layer:not([aria-hidden="true"]) a')].some(link=>link.getBoundingClientRect().bottom>bounds.bottom-6);});expect(clipped).toBe(false);
  if(i<4)await page.screenshot({path:`screenshots/journey-v2/${info.project.name}-step-${states[i]+1}.png`,scale:"css"});
 }
 await progress(journey,.21);await expect.poll(()=>journey.locator('.journey-screen-layer').evaluateAll(nodes=>nodes.map(node=>Number(getComputedStyle(node).opacity)).filter(value=>value>0&&value<1).length)).toBe(2);
 await progress(journey,.95);await expect(journey).toHaveAttribute("data-active-step","3");await expect(journey.getByRole("link",{name:"Google Maps"})).toHaveAttribute("href",/google.com\/maps\/dir/);
 await expect(journey.locator('.phone-photo img')).toHaveAttribute("data-retained","yes");
 expect(await journey.evaluate(node=>node.getBoundingClientRect().height)).toBe(initialHeight);
 await page.screenshot({path:`screenshots/journey-v2/${info.project.name}-route.png`,scale:"css"});
 await journey.getByRole("link",{name:"Пропусни представянето"}).click();await expect(page).toHaveURL(/#phone-guide-end$/);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await progress(journey,1.2);expect((await journey.locator(".phone-guide-grid").boundingBox())!.y).toBeLessThan(0);
});
test("the isolated server-rendered guide works without JavaScript",async({browser,request})=>{
 const html=await (await request.get("/en/classic")).text();
 const guide=html.match(/<section[^>]*class="[^"]*journey-v2[\s\S]*?<\/section>/)?.[0];expect(guide).toBeTruthy();
 const styles=html.match(/<link[^>]+rel="stylesheet"[^>]*>/g)?.join("")||"";
 const context=await browser.newContext({javaScriptEnabled:false});const page=await context.newPage();
 await page.route("**/journey-static-fixture",route=>route.fulfill({contentType:"text/html",body:`<!doctype html><html lang="en"><head>${styles}</head><body><div class="inspired-home">${guide}</div></body></html>`}));
 try{await page.goto("http://localhost:3000/journey-static-fixture");const journey=page.locator(".journey-v2");await expect(journey).toHaveAttribute("data-enhanced","false");await expect(journey.getByRole("link",{name:"Google Maps"})).toBeAttached();expect(await journey.locator(".phone-guide-grid").evaluate(node=>getComputedStyle(node).position)).toBe("relative");}finally{await context.close();}
});
test("native wheel or touch scrolling advances without trapping the page",async({page,context},info)=>{
 await page.goto("/bg/classic");await page.waitForLoadState("networkidle");const journey=page.locator(".journey-v2");await progress(journey,.05);
 const before=await page.evaluate(()=>scrollY);
 if(info.project.use.isMobile){
  const session=await context.newCDPSession(page);const x=page.viewportSize()!.width/2;
  await session.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x,y:650}]});
  for(const y of [570,490,410,330,250])await session.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x,y}]});
  await session.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await session.detach();
 }else await page.mouse.wheel(0,450);
 await expect.poll(()=>page.evaluate(()=>scrollY)).toBeGreaterThan(before+50);
 await page.locator("#phone-guide-title").focus();await page.keyboard.press("Tab");await expect(journey.getByRole("link",{name:"Пропусни представянето"})).toBeFocused();await page.keyboard.press("Enter");await expect(page).toHaveURL(/#phone-guide-end$/);
});
test("reduced motion and short landscape expose every screen without pinning",async({page})=>{
 await page.emulateMedia({reducedMotion:"reduce"});await page.goto("/en/classic");const journey=page.locator(".journey-v2");
 await expect(journey).toHaveAttribute("data-enhanced","false");
 await expect(journey.getByRole("heading",{name:"Near you",exact:true})).toBeAttached();
 await expect(journey.getByRole("link",{name:"Google Maps"})).toBeAttached();
 expect(await journey.locator(".phone-guide-grid").evaluate(node=>getComputedStyle(node).position)).toBe("relative");
 await page.emulateMedia({reducedMotion:"no-preference"});await expect(journey).toHaveAttribute("data-enhanced","true");
 await page.setViewportSize({width:844,height:390});await expect(journey).toHaveAttribute("data-enhanced","false");
 await expect(journey.locator('[inert]')).toHaveCount(0);
});

