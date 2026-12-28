"use client";
import {useEffect,useRef,type MutableRefObject} from "react";
import type {HandState} from "@/lib/handTracking";
import {HandDwell} from "@/lib/handDwell";
import {deviceSensors} from "@/lib/deviceSensors";
import {phoneHandTracker} from "@/lib/phoneTracking";

/** Panel gestures stay independent of the hand holding a phone or a vessel. */
export default function LabPanelHands({handStateRef}:{handStateRef:MutableRefObject<HandState>}) {
  const cursor=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const dwell=new HandDwell<HTMLElement>();
    let frame=0, previous:{x:number;y:number;side:string;panel:HTMLElement}|null=null;
    let outlined:HTMLElement|null=null,side="";
    const clear=()=>{dwell.reset();previous=null;if(outlined)outlined.removeAttribute("data-hand-hover");outlined=null;if(cursor.current)cursor.current.hidden=true;};
    const tick=()=>{
      const now=performance.now(),phone=deviceSensors.getData();
      const occupied=phone.trackingMode==="hand"&&phone.pourArmed?phoneHandTracker.currentHand():null;
      const candidates=[handStateRef.current.rightHand,handStateRef.current.leftHand];
      const hand=candidates.find(h=>h.detected&&!h.isHolding&&h.handedness!==occupied&&now-h.lastUpdateTime<450&&h.isIndexExtended&&!h.isRingExtended&&!h.isPinkyExtended&&h.landmarks[8]&&document.elementFromPoint((1-h.landmarks[8].x)*innerWidth,h.landmarks[8].y*innerHeight)?.closest("[data-hand-panel]"));
      if(!hand){clear();frame=requestAnimationFrame(tick);return;}
      if(side!==hand.handedness){dwell.reset();previous=null;side=hand.handedness;}
      const tip=hand.landmarks[8],x=(1-tip.x)*innerWidth,y=tip.y*innerHeight;
      const hit=document.elementFromPoint(x,y) as HTMLElement|null;
      const panel=hit?.closest<HTMLElement>("[data-hand-panel]");
      if(!panel){clear();frame=requestAnimationFrame(tick);return;}
      const marker=cursor.current;
      if(marker){marker.hidden=false;marker.style.left=`${x}px`;marker.style.top=`${y}px`;}
      if(hand.isMiddleExtended){
        dwell.reset();if(outlined)outlined.removeAttribute("data-hand-hover");outlined=null;
        let scroll:HTMLElement|null=hit;
        while(scroll&&scroll!==panel&&scroll.scrollHeight<=scroll.clientHeight+2)scroll=scroll.parentElement;
        scroll ||= panel;
        if(previous?.panel===panel&&previous.side===hand.handedness){
          const dy=y-previous.y,dx=x-previous.x;
          if(Math.abs(dy)>1)scroll.scrollTop+=Math.max(-70,Math.min(70,dy*2.5));
          if(Math.abs(dx)>1)scroll.scrollLeft+=Math.max(-70,Math.min(70,dx*2.5));
        }
        previous={x,y,side:hand.handedness,panel};
        if(marker){marker.textContent="↕ Vuốt để cuộn";marker.style.background="#206449";}
      }else{
        previous=null;
        const button=hit?.closest<HTMLElement>("button,summary,[data-hand-action]")||null;
        const target=button&&panel.contains(button)&&!button.matches(":disabled,[aria-disabled=true]")?button:null;
        if(outlined!==target){outlined?.removeAttribute("data-hand-hover");outlined=target;target?.setAttribute("data-hand-hover","");}
        const selection=dwell.update(target,now);
        if(marker){marker.textContent=target?`${Math.round(selection.progress*100)}% · Giữ để chọn`:"Trỏ nút · Hai ngón để cuộn";marker.style.background=`linear-gradient(90deg,#206449 ${selection.progress*100}%,#40564b ${selection.progress*100}%)`;}
        if(selection.confirmed)target?.click();
      }
      frame=requestAnimationFrame(tick);
    };
    frame=requestAnimationFrame(tick);
    return()=>{cancelAnimationFrame(frame);clear();};
  },[handStateRef]);
  return <div ref={cursor} hidden className="lab-panel-hand-cursor" aria-hidden="true"/>;
}
