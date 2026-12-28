"use client";
import {useEffect,useRef,type MutableRefObject} from "react";
import type {HandState} from "@/lib/handTracking";
import {HandDwell} from "@/lib/handDwell";
import {biologyHandPoint,biologyScrollBody,moveBiologyRange} from "@/lib/biologyHandControls";
import "./BiologyWorkspace.css";

/** One pointer for standalone Biology and the studio; no extra WebGL context. */
export default function BioLive3DHandCanvas({handStateRef,active=true,tabMode,physics=false}:{handStateRef:MutableRefObject<HandState>;active?:boolean;tabMode?:string;physics?:boolean}){
  const pointer=useRef<HTMLDivElement>(null),label=useRef<HTMLSpanElement>(null);
  useEffect(()=>{
    if(!active)return;
    const dwell=new HandDwell<HTMLElement>(),rangeDwell=new HandDwell<HTMLInputElement>(450);
    let grip:{el:HTMLInputElement;x:number;value:number;width:number}|null=null;
    let zoom:{direction:number;since:number}|null=null;
    let frame=0,side="",outlined:HTMLElement|null=null,pointing=false,lastTime=0,lastModelPoint=0;
    let smooth:{x:number;y:number}|null=null;
    let previous:{x:number;y:number;panel:HTMLElement;body:HTMLElement}|null=null;
    let palm:{x:number;y:number}|null=null,span:number|null=null;
    const clearModel=()=>{if(pointing)window.dispatchEvent(new CustomEvent("bio-hand-point",{detail:{screenX:-1,screenY:-1,isPointing:false}}));pointing=false;modelFeedback=null;};
    const reset=()=>{dwell.reset();rangeDwell.reset();grip=null;zoom=null;previous=null;palm=null;span=null;smooth=null;clearModel();outlined?.removeAttribute("data-bio-hand-hover");outlined=null;if(pointer.current)pointer.current.hidden=true;};
    let modelFeedback:{name:string;progress:number;confirmed?:boolean}|null=null;
    const feedback=(event:Event)=>{modelFeedback=(event as CustomEvent).detail;};
    window.addEventListener("bio-hand-selection",feedback);
    const tick=()=>{
      const now=performance.now(),hs=handStateRef.current;
      const hands=[hs.rightHand,hs.leftHand].filter(h=>h.detected&&now-h.lastUpdateTime<350&&h.landmarks.length===21);
      const pointers=hands.filter(h=>h.isIndexExtended&&!h.isRingExtended&&!h.isPinkyExtended);
      const hand=pointers.find(h=>h.handedness===side)||pointers[0]||hands.find(h=>h.handedness===side)||hands[0];
      if(!hand){reset();frame=requestAnimationFrame(tick);return;}
      if(side!==hand.handedness){reset();side=hand.handedness;}
      const pinky=hand.isPinkyExtended&&!hand.isIndexExtended&&!hand.isMiddleExtended&&!hand.isRingExtended;
      const thumb=hand.isThumbExtended&&!hand.isIndexExtended&&!hand.isMiddleExtended&&!hand.isRingExtended&&!hand.isPinkyExtended;
      const tip=hand.landmarks[thumb?4:pinky?20:8];
      if(!Number.isFinite(tip.x)||!Number.isFinite(tip.y)){reset();frame=requestAnimationFrame(tick);return;}
      const target=biologyHandPoint(tip,innerWidth,innerHeight),dt=Math.min(.05,Math.max(0,(now-lastTime)/1000));lastTime=now;
      if(!smooth)smooth=target;else{const blend=1-Math.exp(-dt/.045);smooth.x+=(target.x-smooth.x)*blend;smooth.y+=(target.y-smooth.y)*blend;}
      const {x,y}=smooth,hit=document.elementFromPoint(x,y) as HTMLElement|null;
      const workspace=hit?.closest(".biology-workspace,[data-bio-hand-surface]"),panel=hit?.closest<HTMLElement>("[data-hand-panel]");
      const point=hand.isIndexExtended&&!hand.isMiddleExtended&&!hand.isRingExtended&&!hand.isPinkyExtended;
      const scroll=hand.isIndexExtended&&hand.isMiddleExtended&&!hand.isRingExtended&&!hand.isPinkyExtended;
      const cursor=pointer.current;
      if(cursor){cursor.hidden=false;cursor.style.left=`${x}px`;cursor.style.top=`${y}px`;cursor.dataset.edge=x>innerWidth*.65?"left":"right";cursor.dataset.bottom=y>innerHeight-70?"true":"false";cursor.style.setProperty("--dwell","0%");}
      if(!workspace){reset();frame=requestAnimationFrame(tick);return;}
      const say=(text:string)=>{if(label.current&&label.current.textContent!==text)label.current.textContent=text;};
      const range=hit?.closest<HTMLInputElement>("input[data-bio-hand-range]")||hit?.closest("[data-bio-range-zone]")?.querySelector<HTMLInputElement>("input[data-bio-hand-range]")||null;
      const enabledRange=range&&!hit?.closest("button,summary,[data-hand-action]")&&!range.disabled&&range.isConnected?range:null;
      const zoomStage=Boolean(hit?.closest("[data-bio-zoom-stage]"));
      const updateZoom=(direction:number)=>{
        clearModel();dwell.reset();rangeDwell.reset();palm=null;span=null;
        if(!zoom||zoom.direction!==direction)zoom={direction,since:hand.lastUpdateTime};
        if(hand.lastUpdateTime-zoom.since>=350)window.dispatchEvent(new CustomEvent(physics?"physics-hand-zoom":"bio-hand-zoom",{detail:{factor:Math.exp(direction*.55*dt)}}));
        say(direction<0?"Ngón cái · phóng gần · hạ ngón để dừng":"Ngón út · thu xa · hạ ngón để dừng");
      };
      if(!point){rangeDwell.reset();grip=null;}
      if(grip&&(!grip.el.isConnected||grip.el.disabled)){grip=null;rangeDwell.reset();}
      if(!(thumb||pinky)||!zoomStage)zoom=null;
      if(scroll){
        clearModel();dwell.reset();palm=null;span=null;outlined?.removeAttribute("data-bio-hand-hover");outlined=null;
        if(panel&&hit){
          const body=biologyScrollBody(hit,panel);
          if(previous?.panel===panel&&previous.body===body){
            const dx=x-previous.x,dy=y-previous.y;
            if(Math.abs(dy)>1)body.scrollTop+=Math.max(-65,Math.min(65,dy*2.5));
            if(Math.abs(dx)>1)body.scrollLeft+=Math.max(-65,Math.min(65,dx*2.5));
          }
          previous={x,y,panel,body};say("↕ Vuốt hai ngón để cuộn · gập ngón để dừng");
        }else{previous=null;say("Đưa hai ngón lên bảng cần cuộn");}
      }else if(point){
        previous=null;palm=null;span=null;
        if(grip||enabledRange){
          clearModel();dwell.reset();zoom=null;
          const el=grip?.el||enabledRange!;
          if(outlined!==el){outlined?.removeAttribute("data-bio-hand-hover");outlined=el;el.setAttribute("data-bio-hand-hover","");}
          if(!grip){
            const selection=rangeDwell.update(el,hand.lastUpdateTime);
            cursor?.style.setProperty("--dwell",`${selection.progress*100}%`);
            say(`Giữ để cầm thanh · ${Math.round(selection.progress*100)}%`);
            if(selection.confirmed)grip={el,x,value:Number(el.value),width:Math.max(160,el.getBoundingClientRect().width)};
          }
          if(grip){moveBiologyRange(grip.el,grip.value,x-grip.x,grip.width);say(`Đang kéo thanh · ${grip.el.value} · gập ngón trỏ để thả`);}
          frame=requestAnimationFrame(tick);return;
        }
        rangeDwell.reset();
        const button=hit?.closest<HTMLElement>("button,summary,[data-hand-action]");
        const enabled=button&&!button.matches(":disabled,[aria-disabled=true]")?button:null;
        if(outlined!==enabled){outlined?.removeAttribute("data-bio-hand-hover");outlined=enabled;enabled?.setAttribute("data-bio-hand-hover","");}
        const selection=dwell.update(enabled,hand.lastUpdateTime);
        if(enabled){zoom=null;clearModel();cursor?.style.setProperty("--dwell",`${selection.progress*100}%`);say(`${enabled.getAttribute("aria-label")||enabled.getAttribute("title")||enabled.innerText?.trim()||"Chọn"} · ${Math.round(selection.progress*100)}%`);if(selection.confirmed)enabled.click();}
        else if(!panel){zoom=null;pointing=true;if(now-lastModelPoint>40){lastModelPoint=now;if(!physics)window.dispatchEvent(new CustomEvent("bio-hand-point",{detail:{screenX:x,screenY:y,normalizedX:x/innerWidth*2-1,normalizedY:1-y/innerHeight*2,isPointing:true}}));}if(modelFeedback){cursor?.style.setProperty("--dwell",`${modelFeedback.progress*100}%`);say(`${modelFeedback.name} · ${modelFeedback.confirmed?"Đã chọn":`${Math.round(modelFeedback.progress*100)}% · Giữ để chọn`}`);}else say(physics?"Trỏ nút hoặc thanh thông số · Nắm tay để xoay góc nhìn":"Trỏ cấu trúc · giữ để chọn");}
        else{clearModel();say("Một ngón: chọn · hai ngón: cuộn bảng");}
      }else{
        clearModel();dwell.reset();previous=null;outlined?.removeAttribute("data-bio-hand-hover");outlined=null;
        if(thumb&&zoomStage&&!panel){updateZoom(-1);}
        else if(pinky&&zoomStage&&!panel){updateZoom(1);}
        else if(panel){palm=null;span=null;say("Một ngón: chọn · hai ngón: cuộn bảng");}
        else if(hands.length===2){
          const distance=Math.hypot(hands[0].palmPos[0]-hands[1].palmPos[0],hands[0].palmPos[1]-hands[1].palmPos[1]);
          if(span!==null&&Math.abs(distance-span)>.003)window.dispatchEvent(new CustomEvent(physics?"physics-hand-zoom":"bio-hand-zoom",{detail:{factor:Math.max(.965,Math.min(1.035,1-(distance-span)*1.8))}}));
          span=distance;palm=null;say("Mở / khép hai tay để thu phóng");
        }else if(!hand.isIndexExtended&&!hand.isMiddleExtended&&!hand.isRingExtended&&!hand.isPinkyExtended&&(hand.gesture==="GRAB"||hand.gripStrength>.48)){
          const p={x:hand.palmPos[0],y:hand.palmPos[1]};
          if(palm&&Math.hypot(p.x-palm.x,p.y-palm.y)*550>.15)window.dispatchEvent(new CustomEvent(physics?"physics-hand-rotate":"bio-hand-rotate",{detail:{dx:(p.x-palm.x)*550,dy:(p.y-palm.y)*550}}));
          palm=p;span=null;say("Nắm tay và dịch chuyển để xoay mô hình");
        }else{palm=null;span=null;say("Trỏ để chọn · hai ngón để cuộn");}
      }
      frame=requestAnimationFrame(tick);
    };
    frame=requestAnimationFrame(tick);return()=>{cancelAnimationFrame(frame);reset();window.removeEventListener("bio-hand-selection",feedback);};
  },[active,handStateRef,tabMode,physics]);
  return <div ref={pointer} hidden className="bio-reach-cursor" aria-hidden="true"><i/><span ref={label}/></div>;
}
