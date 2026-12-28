import type {Chemical} from "./chemicals";
export function materialTransferVisual(chemical:Chemical){
  const phase=chemical.state==="solid"?"solid":chemical.state==="gas"?"gas":"liquid";
  return {phase,color:phase==="solid"?chemical.solidColor||chemical.color:chemical.liquidColor==="transparent"?chemical.color:chemical.liquidColor,solidType:chemical.solidType||"powder"} as const;
}
export function vesselHasLiquid(chemical?:Chemical|null){return chemical?.state==="liquid"||chemical?.state==="aqueous";}
/** Schematic falling grains: positions stay between the two containers. */
export function fallingGrain(from:number[],to:number[],phase:number,index:number){
  const t=((phase+index*.137)%1+1)%1,r=.004*Math.sin(index*2.4);
  return [from[0]+(to[0]-from[0])*t+r,from[1]+(to[1]-from[1])*t*t,from[2]+(to[2]-from[2])*t+r] as [number,number,number];
}
