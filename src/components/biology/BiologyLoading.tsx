import React from "react";
import "./BiologyWorkspace.css";
export default function BiologyLoading({title,current,total}: {title:string;current?:number;total?:number}) {
  const measured=typeof current==="number"&&typeof total==="number"&&total>0;
  return <div className="biology-loading" role="status" aria-live="polite"><div>
    <span className="biology-loading-label">CHUẨN BỊ VÙNG QUAN SÁT</span><h2>{title}</h2>
    <progress aria-label="Tiến độ tải mô hình" {...(measured?{value:current,max:total}:{})}/>
    <p>{measured&&current<total?`Đã tải ${current}/${total} phần mô hình.`:"Đang chuẩn bị mô hình và tên các cấu trúc."}</p>
    <small>Bạn có thể kéo để xoay, cuộn để phóng to và chọn tên cấu trúc sau khi mở.</small>
  </div></div>;
}
