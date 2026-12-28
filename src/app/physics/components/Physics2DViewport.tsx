"use client";
import React,{forwardRef,memo,useEffect,useImperativeHandle,useRef,useState} from "react";
import { evaluatePhysics2D } from "@/lib/physics2d";
import type { Physics2DId } from "@/lib/physics2dCatalog";
import type { Parameters,SimulationState } from "@/lib/physicsStudio";
import Physics2DDiagram from "./Physics2DDiagram";
import Physics2DPlot from "./Physics2DPlot";

export interface Physics2DViewportHandle { publish:(state:SimulationState,p:Parameters)=>void; }
/** Only the diagram animates at frame frequency. Controls, records and readouts update separately. */
const Viewport=forwardRef<Physics2DViewportHandle,{id:Physics2DId;initialState:SimulationState;initialParameters:Parameters;graph:boolean;onSet:(key:string,value:number)=>void}>(({id,initialState,initialParameters,graph,onSet},ref)=>{
  const [frame,setFrame]=useState({state:initialState,p:initialParameters});
  const pending=useRef(frame),scheduled=useRef(0),lastPaint=useRef(-Infinity),graphRef=useRef(graph);
  graphRef.current=graph;
  useImperativeHandle(ref,()=>({publish:(state,p)=>{
    pending.current={state,p};
    if(!scheduled.current)scheduled.current=requestAnimationFrame(function paint(now){
      // Sample the same live clock at 60 Hz for diagrams, 30 Hz for SVG plots.
      // Extra input events replace the pending frame instead of causing redraws.
      if(now-lastPaint.current<(graphRef.current?1000/30:1000/60)-1){scheduled.current=requestAnimationFrame(paint);return;}
      scheduled.current=0;lastPaint.current=now;setFrame(pending.current);
    });
  }}),[]);
  useEffect(()=>()=>{if(scheduled.current)cancelAnimationFrame(scheduled.current);},[]);
  const result=evaluatePhysics2D(id,frame.p,frame.state);
  return <div className="physics-research-stage"><div className="physics-model-status">{result.status}</div>{graph?<Physics2DPlot id={id} p={frame.p} state={frame.state}/>:<Physics2DDiagram id={id} p={frame.p} result={result} time={frame.state.time} onSet={onSet}/>}</div>;
});
Viewport.displayName="Physics2DViewport";
export default memo(Viewport);
