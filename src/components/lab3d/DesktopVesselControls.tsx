"use client";
import React,{useEffect,useState} from "react";
import {deviceSensors} from "@/lib/deviceSensors";
import type { DesktopVesselCommand } from "@/lib/desktopLabControls";
import { WORKBENCH_SURFACE_Y } from "@/lib/handWorkbench";

export type VesselDragMode = "auto" | "move" | "lift" | "tilt";
export default function DesktopVesselControls({selectedId,onSelect,onCommand,disabled,phoneMode,onDesktop,onPhone,position,tilt,dragMode="auto",onDragMode,onPhoneCamera}:{
  selectedId:string;onSelect:(id:string)=>void;onCommand:(action:DesktopVesselCommand)=>void;disabled:boolean;phoneMode:boolean;onDesktop:()=>void;onPhone:()=>void;position:[number,number,number];tilt:number;
  onPhoneCamera?:()=>void;dragMode?:VesselDragMode;onDragMode?:(mode:VesselDragMode)=>void;
}) {
  const [trackingMode,setTrackingMode]=useState(deviceSensors.getData().trackingMode);
  useEffect(()=>deviceSensors.subscribe(data=>setTrackingMode(data.trackingMode)),[]);
  const phoneHint=trackingMode==="hand"?"Bấm Cầm bình trên điện thoại · dịch tay để nâng và di chuyển bình · nghiêng điện thoại để rót":trackingMode==="camera"?"Hướng dấu trên điện thoại về webcam · bấm Cầm bình · di chuyển và nghiêng điện thoại để rót":trackingMode==="inertial"?"Đang dùng ước lượng gia tốc từ điện thoại":"Đang kéo vị trí trên điện thoại · chọn Theo điện thoại để dùng webcam";
  return <div className="desktop-vessel-controls" aria-label="Điều khiển dụng cụ bằng chuột và bàn phím">
    <div className="desktop-control-row">
      <div className="desktop-input-mode" role="group" aria-label="Cách điều khiển dụng cụ">
        <button aria-pressed={!phoneMode} disabled={disabled} onClick={onDesktop}>Chuột & bàn phím</button>
        <button aria-pressed={phoneMode} disabled={disabled} onClick={onPhone}>Điện thoại</button>
      </div>
      <span className="desktop-direct-hint">{phoneMode ? phoneHint : "Giữ thân bình và kéo để nhấc, di chuyển · Cuộn khi giữ để nghiêng · Buông để đặt xuống"}</span>
      {phoneMode&&onPhoneCamera&&<button className="phone-follow-marker" aria-pressed={trackingMode==="camera"} disabled={disabled||trackingMode==="camera"} onClick={onPhoneCamera}>Theo điện thoại</button>}
      <output aria-label="Vị trí dụng cụ">Cao {(Math.max(0,position[1]-WORKBENCH_SURFACE_Y)*100).toFixed(0)} cm · Nghiêng {(tilt*180/Math.PI).toFixed(0)}°</output>
      <details className="desktop-auxiliary-controls" onKeyDown={event=>{if(event.key==="Escape"){event.preventDefault();event.currentTarget.open=false;}}}>
        <summary>Điều khiển phụ & phím</summary>
        <div className="desktop-keyboard-help">
          <strong>Thao tác chuột trực tiếp</strong>
          <p>Kéo thân bình: nhấc và di chuyển theo chuột. Kéo cổ bình hoặc cuộn khi đang giữ để nghiêng. Đưa miệng lọ lên cốc khi đang giữ để rót; buông chuột dừng rót và đặt bình xuống bàn.</p>
          <div className="desktop-vessel-picker" role="group" aria-label="Dụng cụ đang điều khiển">
            <button aria-pressed={selectedId==="bottle-reagent"} disabled={disabled} onClick={()=>onSelect("bottle-reagent")}><kbd>1</kbd> Lọ hóa chất</button>
            <button aria-pressed={selectedId==="beaker-1"} disabled={disabled} onClick={()=>onSelect("beaker-1")}><kbd>2</kbd> Cốc phản ứng</button>
          </div>
          {onDragMode && <div className="desktop-drag-mode" role="group" aria-label="Tùy chọn kéo chuột">{([["auto","Tự nhận thao tác"],["move","Di chuyển trên bàn"],["lift","Nâng / hạ"],["tilt","Nghiêng"]] as const).map(([mode,label])=><button key={mode} aria-pressed={dragMode===mode} disabled={disabled} onClick={()=>{onDesktop();onDragMode(mode);}}>{label}</button>)}</div>}
          <div className="desktop-position-buttons" role="group" aria-label="Di chuyển và nghiêng dụng cụ">
            {([ ["left","←","Sang trái"], ["right","→","Sang phải"], ["forward","↑","Ra xa"], ["back","↓","Lại gần"], ["raise","Nhấc lên","Nhấc dụng cụ lên"], ["lower","Hạ xuống","Hạ dụng cụ xuống"], ["tilt-left","↶ Trái","Nghiêng dụng cụ sang trái"], ["tilt-right","Phải ↷","Nghiêng dụng cụ sang phải"], ["level","Giữ thẳng","Giữ thẳng dụng cụ"], ["place","Đặt xuống bàn","Đặt dụng cụ xuống bàn"] ] as const).map(([action,label,name])=><button key={action} aria-label={name} disabled={disabled} onClick={()=>onCommand(action)}>{label}</button>)}
          </div>
          <p><kbd>1</kbd>/<kbd>2</kbd> chọn dụng cụ · <kbd>↑ ↓ ← →</kbd> di chuyển · <kbd>PageUp</kbd>/<kbd>PageDown</kbd> nhấc/hạ · <kbd>Q</kbd>/<kbd>E</kbd> nghiêng · <kbd>R</kbd> giữ thẳng · <kbd>0</kbd> đặt xuống.</p>
          <p><kbd>P</kbd> rót vào cốc · <kbd>C</kbd> mở tủ · <kbd>W A S D</kbd> xoay góc nhìn · <kbd>+</kbd>/<kbd>−</kbd> thu phóng · <kbd>Home</kbd> về bàn. Giữ <kbd>Shift</kbd> để điều chỉnh chậm.</p>
          <p>Camera thực sự tắt: tay mô phỏng theo chuột. Thu gọn bảng camera xuống góc vẫn giữ nhận diện.</p>
        </div>
      </details>
    </div>
  </div>;
}
