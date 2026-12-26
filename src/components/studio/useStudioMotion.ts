"use client";
import {useEffect,type RefObject} from "react";

/** Native scroll drives the scenes. No wheel interception or React render per frame. */
export function useStudioMotion(root:RefObject<HTMLDivElement|null>,paused:boolean){
 useEffect(()=>{
  const element=root.current;if(!element)return;
  const preference=matchMedia("(prefers-reduced-motion: reduce)");
  let frame=0,active=true,current=window.scrollY,target=window.scrollY,pointerX=0,pointerY=0,x=0,y=0;
  let tracks:{element:HTMLElement;start:number;length:number;pin:boolean}[]=[];
  const faces=Array.from(element.querySelectorAll<HTMLElement>("[data-book-face]"));
  const leaves=Array.from(element.querySelectorAll<HTMLElement>(".sb-leaf"));
  const cover=element.querySelector<HTMLElement>(".sb-cover");
  const clamp=(v:number)=>Math.max(0,Math.min(1,v));
  const measure=()=>{
   tracks=Array.from(element.querySelectorAll<HTMLElement>("[data-motion-track]")).map(node=>({element:node,start:node.getBoundingClientRect().top+scrollY,length:node.offsetHeight,pin:node.hasAttribute("data-motion-pin")}));
   request();
  };
  const render=()=>{
   frame=0;if(!active)return;
   const enabled=!preference.matches&&!paused;
   element.dataset.motion=enabled?"on":"off";
   current+= (target-current)*.14;x+=(pointerX-x)*.08;y+=(pointerY-y)*.08;
   element.style.setProperty("--pointer-x",enabled?x.toFixed(3):"0");element.style.setProperty("--pointer-y",enabled?y.toFixed(3):"0");
   for(const track of tracks){
    const progress=track.pin?clamp((current-track.start)/Math.max(1,track.length-innerHeight)):clamp((current+innerHeight-track.start)/(track.length+innerHeight));
    track.element.style.setProperty("--scene",enabled?progress.toFixed(5):"0");
    track.element.dataset.entered=String(current+innerHeight>track.start+60);
    if(track.element.id==="ds-start"){
     for(const face of faces){const hidden=enabled&&(progress<Number(face.dataset.from)||progress>Number(face.dataset.to));face.inert=hidden;face.setAttribute("aria-hidden",String(hidden));}
     if(cover){cover.style.zIndex=progress>.20?"1":"15";cover.style.setProperty("--depth",progress>.20?"0px":"12px");}
     leaves.forEach((leaf,i)=>{const depth=progress>.42+i*.22?i+2:10-i;leaf.style.zIndex=String(depth);leaf.style.setProperty("--depth",`${depth}px`);});
    }
   }
   if(Math.abs(target-current)>.15||Math.abs(pointerX-x)>.005||Math.abs(pointerY-y)>.005)request();
  };
  function request(){if(!frame)frame=requestAnimationFrame(render);}
  const scroll=()=>{target=window.scrollY;request();};
  const pointer=(event:PointerEvent)=>{if(event.pointerType!=="mouse")return;pointerX=event.clientX/innerWidth-.5;pointerY=event.clientY/innerHeight-.5;request();};
  const leave=()=>{pointerX=0;pointerY=0;request();};
  const observer=new ResizeObserver(measure);observer.observe(element);
  measure();window.addEventListener("scroll",scroll,{passive:true});window.addEventListener("resize",measure);window.addEventListener("pointermove",pointer,{passive:true});document.addEventListener("pointerleave",leave);preference.addEventListener("change",measure);
  return()=>{active=false;cancelAnimationFrame(frame);observer.disconnect();window.removeEventListener("scroll",scroll);window.removeEventListener("resize",measure);window.removeEventListener("pointermove",pointer);document.removeEventListener("pointerleave",leave);preference.removeEventListener("change",measure);};
 },[root,paused]);
}
