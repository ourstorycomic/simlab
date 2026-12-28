import {initialSimulation,type Parameters,type SimulationState} from "./physicsStudio";
import {physicsSweepVariable,PHYSICS_SWEEP_SECONDS} from "./physics2dPlayback";
import type {Physics2DId} from "./physics2dCatalog";

/** Parameter edits do not own playback. Preserve a live physical state, or
 * restart a trajectory when its initial conditions change, without pausing. */
export function retunePhysicsState(id:string,before:Parameters,next:Parameters,s:SimulationState,key:string):SimulationState {
  if(before[key]===next[key])return s;
  if(id==="spring"&&(key==="mass"||key==="stiffness")){
    const oldW=Math.sqrt(before.stiffness/before.mass),newW=Math.sqrt(next.stiffness/next.mass);
    return {...s,phaseOffset:(s.phaseOffset||0)+(oldW-newW)*s.time};
  }
  if(id==="waves"){
    const w=(p:Parameters)=>2*Math.PI*p.mode*Math.sqrt(p.tension/p.density)/(2*p.length)/20;
    return {...s,phaseOffset:(s.phaseOffset||0)+(w(before)-w(next))*s.time};
  }
  if(id==="pendulum")return key==="angle"?{...s,angle:next.angle*Math.PI/180,angularVelocity:0}:{...s};
  const sweep=physicsSweepVariable(id as Physics2DId);
  if(sweep?.key===key)return {...s,time:PHYSICS_SWEEP_SECONDS*(next[key]-sweep.min)/(sweep.max-sweep.min)};
  if(["projectile","freefall","collision","incline","newton"].includes(id))return initialSimulation(next);
  return {...s};
}
