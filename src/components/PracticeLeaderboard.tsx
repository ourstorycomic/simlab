"use client";
import React, { useId } from "react";
import Link from "next/link";
import { X, ArrowRight, Clock3, Layers, Shield, BookOpen, Trophy } from "lucide-react";
import useNativeDialog, { clickedDialogBackdrop } from "@/hooks/useNativeDialog";
import type { LeaderboardEntry, XpLeaderboardEntry } from "@/lib/leaderboardStorage";
import { sampleLeaderboardRow } from "@/lib/leaderboardView";
import "./AccountDialogs.css";

type Mode = LeaderboardEntry["mode"] | "xp";
const modes = [
  {id:"blitz",label:"Phản xạ",title:"Phản xạ 60 giây",detail:"Ghép nhanh, chọn chính xác",icon:Clock3},
  {id:"campaign",label:"Vượt ải",title:"Vượt ải theo khối lớp",detail:"Luyện tập theo chương trình",icon:Layers},
  {id:"survival",label:"Sinh tồn",title:"Sinh tồn",detail:"Duy trì chuỗi trả lời đúng",icon:Shield},
  {id:"xp",label:"Điểm XP",title:"Điểm kinh nghiệm tích lũy",detail:"Tiến bộ qua từng lần luyện tập",icon:BookOpen},
] as const;
const number = new Intl.NumberFormat("vi-VN");
export interface PracticeLeaderboardProps {
  activeTab: Mode; onTabChange: (mode:Mode)=>void;
  grade: number; onGradeChange: (grade:number)=>void;
  entries: LeaderboardEntry[]; xpEntries: XpLeaderboardEntry[];
  currentUserId?: string; profileHref: string; playing: boolean;
  onClose: ()=>void; onLogin: ()=>void; onPractice: (mode:LeaderboardEntry["mode"])=>void;
}
export default function PracticeLeaderboard(props:PracticeLeaderboardProps) {
  const dialog = useNativeDialog(true), id = useId();
  const mode = modes.find(item=>item.id===props.activeTab)!;
  const xp = props.activeTab === "xp";
  const rows = xp ? props.xpEntries : props.entries;
  const myIndex = props.currentUserId ? rows.findIndex(row=>row.userId===props.currentUserId) : -1;
  const hasSamples = rows.some(row=>sampleLeaderboardRow(row.id));
  return <dialog ref={dialog} className="rankings-dialog" aria-labelledby={`${id}-title`} aria-describedby={`${id}-description`}
    onCancel={event=>{event.preventDefault();props.onClose();}} onClick={event=>{if(clickedDialogBackdrop(event))props.onClose();}}>
    <header className="rankings-heading"><div><span className="rankings-kicker">SIMLAB · LUYỆN TẬP</span><h2 id={`${id}-title`}>Bảng xếp hạng</h2><p id={`${id}-description`}>Kết quả luyện tập theo chế độ và khối lớp.</p></div><button className="account-close" aria-label="Đóng bảng xếp hạng" data-initial-focus onClick={props.onClose}><X size={20}/></button></header>
    <div className="rankings-layout">
      <nav className="rankings-nav" role="tablist" aria-label="Nội dung xếp hạng">
        {modes.map((item,index)=><button key={item.id} role="tab" id={`${id}-tab-${item.id}`} aria-selected={props.activeTab===item.id} aria-controls={`${id}-panel`} tabIndex={props.activeTab===item.id?0:-1} onClick={()=>props.onTabChange(item.id)}
          onKeyDown={event=>{let next:number|undefined;if(event.key==="ArrowRight"||event.key==="ArrowDown")next=(index+1)%4;else if(event.key==="ArrowLeft"||event.key==="ArrowUp")next=(index+3)%4;else if(event.key==="Home")next=0;else if(event.key==="End")next=3;if(next!==undefined){event.preventDefault();props.onTabChange(modes[next].id);event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();}}}>
          <item.icon size={17}/><span>{item.label}<small>{item.id==="blitz"?"60 giây":item.id==="campaign"?"Theo khối lớp":item.id==="survival"?"3 lượt sai":"Tích lũy"}</small></span>
        </button>)}
      </nav>
      <section className="rankings-panel" role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${props.activeTab}`}>
        <div className="rankings-context"><div><h3>{mode.title}</h3><p>{mode.detail}</p></div><span>{rows.length} kết quả</span></div>
        {!xp&&<div className="rankings-filters" role="group" aria-label="Lọc bảng xếp hạng theo khối lớp">{[[0,"Tất cả"],[8,"Lớp 8–9"],[10,"Lớp 10"],[11,"Lớp 11"],[12,"Lớp 12"]].map(([value,label])=><button key={value} aria-pressed={props.grade===value} onClick={()=>props.onGradeChange(Number(value))}>{label}</button>)}</div>}
        <div className="rankings-table-scroll" tabIndex={0} aria-label="Danh sách kết quả, có thể cuộn">
          <table className="rankings-table"><thead><tr><th scope="col">Hạng</th><th scope="col">Người học</th><th scope="col" className="rankings-detail">{xp?"Cấp độ":"Chính xác"}</th><th scope="col">{xp?"Điểm XP":"Điểm"}</th></tr></thead>
            <tbody>{rows.map((row,index)=>{
              const isMe=!!props.currentUserId&&row.userId===props.currentUserId;
              const isSample=sampleLeaderboardRow(row.id);
              const detail="xp" in row ? `Cấp ${row.level}` : `${Math.round(row.accuracy)}%`;
              const streak="xp" in row ? `Chuỗi ${row.streak} ngày` : `Chuỗi ${row.maxCombo} câu`;
              const score="xp" in row ? row.xp : row.score;
              return <tr key={row.id} data-current={isMe||undefined}><td className="rankings-place">{String(index+1).padStart(2,"0")}</td><td><div className="rankings-person"><span className="rankings-avatar" aria-hidden="true">{row.userName.trim().split(/\s+/).slice(-1)[0]?.slice(0,1)||"S"}</span><div><span className="rankings-name">{row.userName}{isMe&&<small className="rankings-me">Bạn</small>}{isSample&&<small className="rankings-sample">Mẫu</small>}</span><span className="rankings-school">{row.userSchool||"Người học SimLab"}</span><small className="rankings-mobile-detail">{detail} · {streak}</small></div></div></td><td className="rankings-detail">{detail}<small>{streak}</small></td><td className="rankings-score">{number.format(score)}</td></tr>;
            })}</tbody>
          </table>
          {!rows.length&&<div className="rankings-empty"><Trophy size={28}/><h3>Chưa có kết quả phù hợp</h3><p>{props.grade?"Thử khối lớp khác hoặc xem tất cả kết quả.":"Hoàn thành một lượt luyện tập để lưu kết quả của bạn."}</p>{!!props.grade&&<button onClick={()=>props.onGradeChange(0)}>Xem tất cả kết quả</button>}</div>}
        </div>
        <p className="rankings-source">{hasSamples?"Các dòng “Mẫu” là dữ liệu minh họa, không phải thành tích của học sinh thật.":xp?"Xếp theo tổng điểm kinh nghiệm từ cao xuống thấp.":"Xếp theo điểm; nếu bằng điểm, ưu tiên độ chính xác."}</p>
      </section>
    </div>
    <footer className="rankings-footer"><div><strong>{!props.currentUserId?"Lưu kết quả của bạn":myIndex>=0?`Bạn đang ở hạng ${myIndex+1}`:"Bạn chưa có kết quả trong mục này"}</strong><span>{!props.currentUserId?"Đăng nhập để lưu điểm và theo dõi tiến bộ.":myIndex>=0?`${number.format("xp" in rows[myIndex]?rows[myIndex].xp:rows[myIndex].score)} ${xp?"XP":"điểm"} trong bảng đang xem.`:"Hoàn thành một lượt luyện tập để ghi nhận thành tích."}</span></div>
      {props.playing?<button className="rankings-primary" onClick={props.onClose}>Trở lại lượt đang chơi<ArrowRight size={16}/></button>:xp?(props.currentUserId?<Link className="rankings-primary" href={props.profileHref}>Xem tiến độ học tập<ArrowRight size={16}/></Link>:<button className="rankings-primary" onClick={props.onLogin}>Đăng nhập<ArrowRight size={16}/></button>):<button className="rankings-primary" onClick={()=>props.onPractice(props.activeTab as LeaderboardEntry["mode"])}>Luyện tập {mode.label.toLowerCase()}<ArrowRight size={16}/></button>}
    </footer>
  </dialog>;
}
