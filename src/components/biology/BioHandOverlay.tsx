"use client";
import {useEffect,useRef,useState,type MutableRefObject} from "react";
import dynamic from "next/dynamic";
import {createHandState,type HandState} from "@/lib/handTracking";
import type {BioTabMode} from "@/components/BiologyBench";
import {Camera,Hand,X} from "lucide-react";
import HandGestureGuide from "../lab3d/HandGestureGuide";
const Tracker=dynamic(()=>import("@/components/lab3d/Lab3DHandTracker"),{ssr:false});
interface Props {currentTab?:BioTabMode;onTabChange?:(tab:BioTabMode)=>void;externalHandStateRef?:MutableRefObject<HandState>;hideTracker?:boolean;enabled?:boolean;onEnabledChange?:(enabled:boolean)=>void;}
export default function BioHandOverlay({externalHandStateRef,hideTracker=false,enabled:controlled,onEnabledChange}:Props){
  const [internal,setInternal]=useState(false),[guideOpen,setGuideOpen]=useState(false);
  const own=useRef(createHandState()),hand=externalHandStateRef||own,enabled=controlled??internal;
  useEffect(()=>{if(!guideOpen)return;const close=(e:KeyboardEvent)=>{if(e.key==="Escape")setGuideOpen(false);};window.addEventListener("keydown",close);return()=>window.removeEventListener("keydown",close);},[guideOpen]);
  if(hideTracker)return null;
  return <>
    <button className="ui-button" aria-expanded={guideOpen} aria-controls="biology-hand-signs" onClick={()=>setGuideOpen(v=>!v)}><Hand size={15}/>Ký hiệu tay</button>
    <button className={`ui-button ${enabled?"ui-button-primary":""}`} aria-pressed={enabled} onClick={()=>{setInternal(!enabled);onEnabledChange?.(!enabled);}}><Camera size={15}/>{enabled?"Tắt camera tay":"Bật camera tay"}</button>
    {guideOpen&&<aside data-hand-panel id="biology-hand-signs" className="bio-hand-guide" aria-label="Hướng dẫn ký hiệu tay Sinh học"><header><strong>Điều khiển bằng tay</strong><button className="ui-button" aria-label="Đóng hướng dẫn ký hiệu tay" onClick={()=>setGuideOpen(false)}><X size={16}/></button></header><HandGestureGuide hand={hand} active={enabled} subject="biology"/></aside>}
    {enabled&&<Tracker handStateRef={hand} showPreview autoStart subject="biology"/>}
  </>;
}
