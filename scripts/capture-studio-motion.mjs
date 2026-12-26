import {chromium} from "@playwright/test";
import {mkdir} from "node:fs/promises";

const directory="screenshots/studio";
await mkdir(directory,{recursive:true});
const browser=await chromium.launch();
const context=await browser.newContext({viewport:{width:1280,height:800},reducedMotion:"no-preference",recordVideo:{dir:"artifacts/studio-video",size:{width:1280,height:800}}});
const page=await context.newPage();
const errors=[];page.on("pageerror",error=>errors.push(error.message));
await page.goto((process.env.PREVIEW_URL||"http://localhost:3001")+"/bg/preview");
await page.waitForTimeout(2500);
const scrollThrough=async(selector,fraction)=>{
 const destination=await page.locator(selector).evaluate((element,f)=>element.getBoundingClientRect().top+scrollY+(element.clientHeight-innerHeight)*f,fraction);
 const start=await page.evaluate(()=>scrollY);
 for(let step=1;step<=40;step++){await page.evaluate(top=>window.scrollTo({top,behavior:"instant"}),start+(destination-start)*step/40);await page.waitForTimeout(35);}
 await page.waitForTimeout(800);
};
await scrollThrough(".ds-opening",.24);
await page.screenshot({path:`${directory}/motion-billboard.png`});
await scrollThrough(".ds-opening",.46);
await page.screenshot({path:`${directory}/motion-book-guide.png`});
await scrollThrough(".ds-opening",.68);
await scrollThrough(".ds-opening",.93);
await scrollThrough(".ds-manifesto",.4);
await scrollThrough(".ds-chapters",.5);
await page.screenshot({path:`${directory}/motion-chapter.png`});
await scrollThrough(".ds-chapters",.92);
await scrollThrough(".ds-panorama",.7);
await page.screenshot({path:`${directory}/motion-panorama.png`});
await page.locator(".spatial-stage").scrollIntoViewIfNeeded();
await page.mouse.move(5,5);await page.waitForTimeout(2500);
const video=page.video();await context.close();
await video.saveAs(`${directory}/motion-preview.webm`);
await browser.close();
if(errors.length)throw new Error(errors.join("\n"));
console.log("Recorded live motion and three scene screenshots; no page errors.");
