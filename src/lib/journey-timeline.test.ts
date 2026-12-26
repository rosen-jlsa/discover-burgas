import {describe,it,expect} from "vitest";
import {journeyTimeline} from "./journey-timeline";
describe("journey timeline",()=>{
 it("clamps endpoints and invalid progress",()=>{expect(journeyTimeline(-1).position).toBe(0);expect(journeyTimeline(2).position).toBe(3);expect(journeyTimeline(NaN).position).toBe(0);});
 it("holds all four chapters and blends continuously in both directions",()=>{
  expect([.05,.3,.55,.9].map(p=>journeyTimeline(p).active)).toEqual([0,1,2,3]);
  for(const boundary of [.25,.5,.75])expect(Math.abs(journeyTimeline(boundary-.00001).position-journeyTimeline(boundary+.00001).position)).toBeLessThan(.001);
  const forward=Array.from({length:101},(_,i)=>journeyTimeline(i/100).position);
  expect(forward.every((p,i)=>i===0||p>=forward[i-1])).toBe(true);
  expect([...forward].reverse()).toEqual(Array.from({length:101},(_,i)=>journeyTimeline((100-i)/100).position));
 });
});
