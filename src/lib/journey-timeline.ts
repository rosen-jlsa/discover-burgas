const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
/** Hold each chapter, then blend into the next over the final 35% of its interval. */
export function journeyTimeline(progress: number) {
 const bounded=clamp(Number.isFinite(progress)?progress:0,0,1);
 const chapter=Math.min(3,Math.floor(bounded*4));
 const blend=clamp((bounded*4-chapter-.65)/.35,0,1);
 const position=Math.min(3,chapter+blend*blend*(3-2*blend));
 return {progress:bounded,active:Math.round(position),position};
}
