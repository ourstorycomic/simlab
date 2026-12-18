"use client";
import React,{forwardRef,memo,useImperativeHandle,useState} from "react";
import { evaluatePhysics2D } from "@/lib/physics2d";
import type { Physics2DId } from "@/lib/physics2dCatalog";
import type { Parameters,SimulationState } from "@/lib/physicsStudio";
import Physics2DDiagram from "./Physics2DDiagram";
import Physics2DPlot from "./Physics2DPlot";

export interface Physics2DViewportHandle { publish:(state:SimulationState,p:Parameters)=>void; }
/** Only the diagram animates at frame frequency. Controls, records and readouts update separately. */
const Viewport=forwardRef<Physics2DViewportHandle,{id:Physics2DId;initialState:SimulationState;initialParameters:Parameters;graph:boolean;onSet:(key:string,value:number)=>void}>(({id,initialState,initialParameters,graph,onSet},ref)=>{
  const [frame,setFrame]=useState({state:initialState,p:initialParameters});
  useImperativeHandle(ref,()=>({publish:(state,p)=>setFrame({state,p})}),[]);
  const result=evaluatePhysics2D(id,frame.p,frame.state);
  return <div className="physics-research-stage"><div className="physics-model-status">{result.status}</div>{graph?<Physics2DPlot id={id} p={frame.p} state={frame.state}/>:<Physics2DDiagram id={id} p={frame.p} result={result} time={frame.state.time} onSet={onSet}/>}</div>;
});
Viewport.displayName="Physics2DViewport";
export default memo(Viewport);
