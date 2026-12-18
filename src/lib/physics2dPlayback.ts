import { physics2DLesson,type Physics2DId } from "./physics2dCatalog";
export const PHYSICS_SWEEP_SECONDS=10;
/** Closed-form models follow elapsed time even when the renderer drops frames. */
export function physicsPlaybackDelta(previous:number,now:number,rate=1){
  return [previous,now,rate].every(Number.isFinite)&&rate>0?Math.max(0,(now-previous)/1000)*rate:0;
}
const sweepKeys:Partial<Record<Physics2DId,string>>={hooke:"force",network:"voltage",refraction:"angle",buoyancy:"immersion",interference:"position",gas:"volume",hydrostatics:"depth",reflection:"angle"};
export function physicsSweepVariable(id:Physics2DId){const key=sweepKeys[id];return physics2DLesson(id)?.variables.find(variable=>variable.key===key);}
export function physicsSweepValue(id:Physics2DId,time:number){
  const variable=physicsSweepVariable(id);if(!variable)return null;
  const progress=Math.max(0,Math.min(1,time/PHYSICS_SWEEP_SECONDS));
  const value=variable.min+(variable.max-variable.min)*progress;
  return {key:variable.key,value:Number(value.toFixed(4))};
}
