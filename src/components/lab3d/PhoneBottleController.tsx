"use client";

import React, { useEffect,useRef } from "react";
import Image from "next/image";
import type { PhoneMotion } from "@/lib/phoneControl";

export interface PhoneBottleControllerProps {
  trackingMode: PhoneMotion["trackingMode"];
  sensorMode: boolean;
  roll: number;
  armed: boolean;
  canHold: boolean;
  formula: string;
  name: string;
  materialPhase?: "solid"|"liquid"|"gas";
  color: string;
  fill: number;
  receiverFill: number;
  pouring: boolean;
  status: string;
  touch: { x: number; y: number };
  onHold: (held: boolean) => void;
  onMove: (position: { x: number; y: number }) => void;
  onRoll: (roll: number) => void;
}

/** A lightweight SVG handle: the phone does not render a second WebGL laboratory. */
export default function PhoneBottleController(props: PhoneBottleControllerProps) {
  const drag = useRef<{ id: number; x: number; y: number; touch: { x: number; y: number } } | null>(null);
  const keyboardGrip=useRef(false);
  const latched=useRef(false);
  useEffect(()=>{if(!props.armed)latched.current=false;},[props.armed]);
  const fill = Math.max(0, Math.min(.9, props.fill));
  const release = () => { if(drag.current||keyboardGrip.current){drag.current = null;keyboardGrip.current=false;if(!latched.current)props.onHold(false);} };
  return (
    <section className="bottle-controller" aria-label="Bình điều khiển">
      <div className="bottle-identity"><h1>{props.formula || "Bình thí nghiệm"}</h1><span>{props.name}</span></div>
      <button
        className="bottle-grip"
        aria-label="Giữ bình để nhấc và rót"
        aria-pressed={props.armed}
        disabled={!props.canHold}
        data-held={props.armed}
        onPointerDown={event => {
          if (!event.isPrimary || event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, touch: { ...props.touch } };
          props.onHold(true);
        }}
        onPointerMove={event => {
          if (!drag.current || drag.current.id !== event.pointerId || props.trackingMode === "hand" || props.trackingMode === "camera") return;
          props.onMove({
            x: Math.max(-1, Math.min(1, drag.current.touch.x + (event.clientX - drag.current.x) / 180)),
            y: Math.max(0, Math.min(1, drag.current.touch.y - (event.clientY - drag.current.y) / 220)),
          });
        }}
        onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release} onBlur={release}
        onContextMenu={event => event.preventDefault()}
        onKeyDown={event => { if ((event.key === " " || event.key === "Enter") && !event.repeat) { event.preventDefault();keyboardGrip.current=true;props.onHold(true); } }}
        onKeyUp={event => { if (event.key === " " || event.key === "Enter") { event.preventDefault(); release(); } }}
      >
        {props.trackingMode === "camera" ? <Image src="/markers/phone-37.svg" unoptimized width={280} height={280} alt="Dấu nhận diện điện thoại: hướng màn hình về webcam" draggable={false} /> : (
          <svg viewBox="0 0 320 360" aria-hidden="true" className="bottle-illustration">
            <defs>
              <linearGradient id="controller-glass" x1="0" x2="1"><stop stopColor="#d3e5df" stopOpacity=".8"/><stop offset=".22" stopColor="#fff" stopOpacity=".9"/><stop offset=".7" stopColor="#fff" stopOpacity=".4"/><stop offset="1" stopColor="#b6d1c7" stopOpacity=".8"/></linearGradient>
              <clipPath id="controller-bottle"><path d="M132 44h56v49c0 13 44 30 44 61v144c0 14-10 24-24 24h-96c-14 0-24-10-24-24V154c0-31 44-48 44-61Z"/></clipPath>
            </defs>
            <ellipse cx="160" cy="340" rx={props.armed ? 56 : 75} ry="8" fill="#294d3c" opacity={props.armed ? .06 : .12}/>
            <g transform={`translate(0 ${props.armed ? -10 : 0}) rotate(${props.roll} 160 183)`}>
              <path d="M132 44h56v49c0 13 44 30 44 61v144c0 14-10 24-24 24h-96c-14 0-24-10-24-24V154c0-31 44-48 44-61Z" fill="url(#controller-glass)" stroke="#7b9b8e" strokeWidth="2"/>
              <g clipPath="url(#controller-bottle)">
                {props.materialPhase==="solid"?Array.from({length:Math.ceil(fill*22)},(_,i)=><path key={i} d={`M${100+(i%6)*20} ${308-Math.floor(i/6)*15}l8 -9l10 4l-3 9Z`} fill={props.color} stroke="#52675c"/>):<rect x="80" y={318 - fill * 215} width="160" height="235" fill={props.color} opacity=".68"/>}
                <path d="M101 155v141q0 12 12 12" fill="none" stroke="white" strokeOpacity=".85" strokeWidth="7" strokeLinecap="round"/>
                <path d="M218 162v129" stroke="white" strokeOpacity=".6" strokeWidth="3"/>
              </g>
              <rect x="126" y="35" width="68" height="15" rx="4" fill="#f4f8f6" stroke="#7b9b8e" strokeWidth="2"/>
              <path d="M133 55h54m-54 6h54" stroke="#a7c0b6"/>
              <rect x="102" y="193" width="116" height="76" rx="3" fill="#fffefa" stroke="#d3ddd7"/>
              <path d="M111 205h98" stroke="#28634c" strokeWidth="4"/>
              <text x="160" y="234" textAnchor="middle" fontSize={props.formula.length > 8 ? 16 : 24} fontWeight="600" fill="#244c3d">{props.formula || "SIMLAB"}</text>
              <text x="160" y="254" textAnchor="middle" fontSize="10" fill="#6b7f74">{Math.round(fill * 100)}% · MÔ PHỎNG</text>
            </g>
            {props.pouring && props.materialPhase==="solid"&&<g fill={props.color}>{[0,1,2,3,4].map(i=><circle key={i} cx={258+i*3} cy={165+i*23} r="4"/>)}</g>}
            {props.pouring && props.materialPhase!=="solid" && <path d="M255 158q30 36 19 124" fill="none" stroke={props.color} strokeWidth="5" strokeLinecap="round" className="bottle-flow"/>}
          </svg>
        )}
        <span className="bottle-grip-caption">{props.armed ? "Đang cầm bình" : props.trackingMode==="camera"?"Bấm Cầm bình bên dưới · không che dấu":"Bấm Cầm bình bên dưới hoặc giữ hình bình"}</span>
      </button>
      <button className="bottle-hold-toggle" disabled={!props.canHold&&!props.armed} aria-pressed={props.armed} onClick={()=>{latched.current=!props.armed;props.onHold(!props.armed);}}>{props.armed?"Đặt bình xuống · dừng rót":"Cầm bình · bắt đầu thao tác"}</button>
      <div className="bottle-live-row"><span>{props.trackingMode === "camera" && !props.sensorMode ? "Webcam theo dõi dấu" : `${Math.round(props.roll)}°`}</span><span>Cốc nhận <b>{Math.round(props.receiverFill * 100)}%</b></span></div>
      {!props.sensorMode && props.trackingMode !== "camera" && <label className="bottle-angle">Nghiêng bình<input aria-label="Nghiêng trái phải" type="range" min="-70" max="70" value={props.roll} onChange={event => props.onRoll(Number(event.target.value))}/></label>}
      <p className="bottle-status" role="status" data-pouring={props.pouring}>{props.status}</p>
      <p className="bottle-gesture-hint">{props.trackingMode === "hand" ? "Nâng / dịch tay · dốc hoặc nghiêng điện thoại để rót" : props.trackingMode === "camera" ? "Hướng dấu về webcam · di chuyển và nghiêng điện thoại" : "Giữ và kéo bình để di chuyển · nghiêng để rót"}</p>
    </section>
  );
}
