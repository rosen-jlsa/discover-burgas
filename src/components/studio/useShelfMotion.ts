"use client";
import {useEffect,type RefObject} from "react";

export function useShelfMotion(root:RefObject<HTMLDivElement|null>,paused:boolean,collectionKey:string){
 useEffect(()=>{
  const shelf=root.current?.querySelector<HTMLElement>(".ds-books");if(!shelf)return;
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");let frame=0,last=0,direction=1,visible=false,hover=false,focused=false,position=shelf.scrollLeft;
  const render=(time:number)=>{const dt=Math.min(time-last,40);last=time;const drifting=visible&&!hover&&!focused&&!paused&&!reduced.matches&&!document.hidden;shelf.dataset.drifting=String(drifting);if(drifting){const end=shelf.scrollWidth-shelf.clientWidth;if(end>5){position=Math.max(0,Math.min(end,position+direction*dt*.025));shelf.scrollLeft=position;if(position>=end-1)direction=-1;if(position<=1)direction=1;}}else position=shelf.scrollLeft;frame=requestAnimationFrame(render);};
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;},{threshold:.15});observer.observe(shelf);
  const enter=()=>{hover=true;};const leave=()=>{hover=false;shelf.querySelectorAll<HTMLElement>(".ds-book").forEach(book=>{book.style.setProperty("--tilt-x","0");book.style.setProperty("--tilt-y","0");});};
  const focus=()=>{focused=true;};const blur=(event:FocusEvent)=>{focused=shelf.contains(event.relatedTarget as Node|null);};
  const pointer=(event:PointerEvent)=>{if(event.pointerType!=="mouse"||paused||reduced.matches)return;const book=(event.target as Element).closest<HTMLElement>(".ds-book");if(!book)return;const rect=book.getBoundingClientRect();book.style.setProperty("--tilt-x",String((event.clientX-rect.left)/rect.width-.5));book.style.setProperty("--tilt-y",String((event.clientY-rect.top)/rect.height-.5));};
  shelf.addEventListener("pointerenter",enter);shelf.addEventListener("pointerleave",leave);shelf.addEventListener("pointermove",pointer,{passive:true});shelf.addEventListener("focusin",focus);shelf.addEventListener("focusout",blur);frame=requestAnimationFrame(render);
  return()=>{cancelAnimationFrame(frame);observer.disconnect();shelf.removeEventListener("pointerenter",enter);shelf.removeEventListener("pointerleave",leave);shelf.removeEventListener("pointermove",pointer);shelf.removeEventListener("focusin",focus);shelf.removeEventListener("focusout",blur);};
 },[root,paused,collectionKey]);
}
