// Pure, injected clock; expiry only allows an explicit local action, never dispatches anything.
export const CLOCK_TOLERANCE_MS=2000;
export function clockSample(clock){
 const mono=clock.monotonic(),wall=clock.wall();
 if(!Number.isFinite(mono)||!Number.isFinite(wall)||mono<0)throw Error("CLOCK_CHANGED");
 return {mono,wall};
}
export function waitState(start,now,delaySeconds){
 const valid=o=>o!=null&&Number.isFinite(o.mono)&&o.mono>=0&&Number.isFinite(o.wall);
 const invalid={status:"CLOCK_CHANGED",remainingMs:0};
 // Zero is the internal initial-check sentinel; persisted delays remain 3–300s.
 if(!valid(start)||!valid(now)||!Number.isSafeInteger(delaySeconds)||(delaySeconds!==0&&(delaySeconds<3||delaySeconds>300)))return invalid;
 const mono=now.mono-start.mono,wall=now.wall-start.wall;
 if(!Number.isFinite(mono)||!Number.isFinite(wall)||mono<0||wall<0||Math.abs(mono-wall)>CLOCK_TOLERANCE_MS)return invalid;
 const remainingMs=Math.max(0,delaySeconds*1000-mono);
 return {status:remainingMs===0?"READY":"WAITING",remainingMs};
}
