"use client";

import React, { useEffect, useRef, useState } from "react";
import PhysicsLessonSupport, {
  PhysicsHelpButton,
} from "./PhysicsLessonSupport";
import PracticeSteps from "./PracticeSteps";
import Modal from "./Modal";
import {
  Download,
  Expand,
  Minimize2,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Play,
  Pause,
} from "lucide-react";

export type Reading = { label: string; value: string; unit?: string };

export const ParameterControl = React.memo(function ParameterControl({
  label,
  symbol,
  unit,
  value,
  min,
  max,
  step = 1,
  onChange,
}: {
  label: string;
  symbol?: string;
  unit: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
}) {
  const [draft, setDraft] = useState(String(value));
  const [slider,setSlider]=useState(value);
  const editing=useRef(false),dragging=useRef(false),frame=useRef(0),pending=useRef<number|null>(null),change=useRef(onChange);
  change.current=onChange;
  useEffect(()=>{if(!editing.current)setDraft(String(value));if(!dragging.current)setSlider(value);},[value]);
  useEffect(()=>()=>{if(frame.current)cancelAnimationFrame(frame.current);},[]);
  const flush=()=>{if(frame.current)cancelAnimationFrame(frame.current);frame.current=0;const next=pending.current;pending.current=null;if(next!==null)change.current(next);};
  const schedule=(next:number)=>{setSlider(next);setDraft(String(next));pending.current=next;if(!frame.current)frame.current=requestAnimationFrame(flush);};
  const commit = () => {
    const parsed = draft.trim() === "" ? NaN : Number(draft);
    const bounded = Number.isFinite(parsed)
      ? Math.min(max, Math.max(min, parsed))
      : value;
    const next = Number(
      Math.min(
        max,
        Math.max(min, min + Math.round((bounded - min) / step) * step),
      ).toFixed(8),
    );
    onChange(next);
    setDraft(String(next));
  };
  return (
    <label className="parameter-field">
      <span className="parameter-label">
        {label}
        {symbol && <small>{symbol}</small>}
      </span>
      <span className="parameter-value">
        <input
          type="number"
          aria-label={label}
          min={min}
          max={max}
          step={step}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onFocus={()=>{editing.current=true;}}
          onBlur={()=>{editing.current=false;commit();}}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur();
            if (e.key === "Escape") setDraft(String(value));
          }}
        />
        <span>{unit}</span>
      </span>
      <input
        className="parameter-range"
        type="range"
        aria-label={`${label} — thanh trượt`}
        min={min}
        max={max}
        step={step}
        value={slider}
        onPointerDown={e=>{dragging.current=true;e.currentTarget.setPointerCapture(e.pointerId);}}
        onPointerUp={()=>{dragging.current=false;flush();}}
        onPointerCancel={()=>{dragging.current=false;flush();}}
        onLostPointerCapture={()=>{dragging.current=false;flush();}}
        onKeyUp={flush}
        onBlur={flush}
        onChange={(e) => schedule(Number(e.target.value))}
      />
      <span className="parameter-bounds">
        <span>
          {min} {unit}
        </span>
        <span>
          {max} {unit}
        </span>
      </span>
    </label>
  );
});

export default function ExperimentWorkspace({
  title,
  code,
  instruction,
  controls,
  readings,
  parameters = [],
  children,
  actions,
  onReset,
  guide,
  playback,
  getLiveSnapshot,
}: {
  title: string;
  code: string;
  instruction: string;
  controls: React.ReactNode;
  readings: Reading[];
  parameters?: Reading[];
  children: React.ReactNode;
  actions?: React.ReactNode;
  onReset: () => void;
  guide: React.ReactNode;
  playback?: {running:boolean;onToggle:()=>void;startLabel?:string;pauseLabel?:string;time?:number;duration?:number;rate?:number;onRate?:(rate:number)=>void};
  getLiveSnapshot?:()=>Reading[];
}) {
  const [focus, setFocus] = useState(false);
  const [settings, setSettings] = useState(true);
  const [records, setRecords] = useState<{ time: string; values: string[] }[]>(
    [],
  );
  const [showRecords, setShowRecords] = useState(false);
  const returnFocus = useRef<HTMLButtonElement>(null);
  const allReadings = [...parameters, ...readings];
  const fieldCount = allReadings.length;
  const storageKey = `simlab-practice:${code}`;
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey) || "[]");
      if (Array.isArray(saved))
        setRecords(
          saved
            .filter(
              (row) =>
                typeof row?.time === "string" &&
                Array.isArray(row.values) &&
                row.values.length === fieldCount &&
                row.values.every((v: unknown) => typeof v === "string"),
            )
            .slice(-100),
        );
    } catch {
      /* Storage may be unavailable in a private browser. */
    }
  }, [storageKey, fieldCount]);
  useEffect(() => {
    if (!focus) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.querySelector("dialog[open]")) {
        setFocus(false);
        returnFocus.current?.focus();
      }
    };
    document.addEventListener("keydown", escape);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", escape);
    };
  }, [focus]);
  const capture = () => {
    const next = [
      ...records.slice(-99),
      {
        time: new Date().toLocaleTimeString("vi-VN"),
        values: (getLiveSnapshot?.() || allReadings).map((r) => r.value),
      },
    ];
    setRecords(next);
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      /* In-memory recording remains available. */
    }
    setShowRecords(true);
  };
  const exportRecords = () => {
    const quote = (s: string) => `"${s.replaceAll('"', '""')}"`;
    const csv = [
      [
        "Lần đo",
        "Thời gian",
        ...allReadings.map((r) => `${r.label}${r.unit ? ` (${r.unit})` : ""}`),
      ],
      ...records.map((r, i) => [String(i + 1), r.time, ...r.values]),
    ]
      .map((row) => row.map(quote).join(","))
      .join("\r\n");
    const url = URL.createObjectURL(
      new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = `${code}-so-lieu.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return (
    <section
      tabIndex={0}
      onPointerDownCapture={event=>{if((event.target as Element).closest("svg")&&!(event.target as Element).closest("button"))event.currentTarget.focus({preventScroll:true});}}
      onKeyDown={event=>{if(playback&&event.code==="Space"&&!event.repeat&&!(event.target as Element).closest('input,select,textarea,button,dialog,[contenteditable="true"]')&&!document.querySelector('dialog[open],[role="dialog"][aria-modal="true"]')){event.preventDefault();playback.onToggle();}}}
      className={`experiment-workspace ${focus ? "experiment-focus" : ""} ${settings ? "" : "settings-collapsed"}`}
      aria-label={title}
    >
      <div className="experiment-commandbar">
        <div>
          <span className="experiment-code">{code}</span>
          <strong>{title}</strong>
        </div>
        <div className="experiment-actions">
          {playback && <button className="ui-button ui-button-primary experiment-top-playback" aria-pressed={playback.running} onClick={playback.onToggle}>{playback.running?<Pause size={16}/>:<Play size={16}/>} {playback.running?(playback.pauseLabel||"Tạm dừng"):(playback.startLabel||"Chạy mô phỏng")}</button>}
          {actions}
          <PhysicsHelpButton />
          <button
            className="ui-button"
            aria-pressed={settings}
            aria-label={settings ? "Ẩn bảng thông số" : "Hiện bảng thông số"}
            title={settings ? "Ẩn bảng thông số" : "Hiện bảng thông số"}
            onClick={() => setSettings(!settings)}
          >
            <SlidersHorizontal size={15} />
            <span>Thông số</span>
          </button>
          <button
            className="ui-button"
            onClick={onReset}
            title="Đặt lại thí nghiệm"
          >
            <RotateCcw size={15} />
            <span>Đặt lại</span>
          </button>
          <button className="ui-button" onClick={capture}>
            <Plus size={15} />
            Ghi số liệu
          </button>
          <button
            ref={returnFocus}
            className="ui-button icon-button"
            aria-label={focus ? "Thoát trình chiếu" : "Mở chế độ trình chiếu"}
            onClick={() => setFocus(!focus)}
          >
            {focus ? <Minimize2 size={16} /> : <Expand size={16} />}
          </button>
        </div>
      </div>
      <div className="experiment-stepbar"><PracticeSteps steps={["Điều chỉnh thông số", "Chạy và quan sát", "Ghi số liệu"]} current={records.length ? 2 : playback?.running ? 1 : 0}/><span>Thay từng thông số để dễ so sánh kết quả.</span></div>
      <div className="experiment-body">
        {settings && (
          <aside id="physics-parameters" className="experiment-parameters">
            <h2>1. Thiết lập thí nghiệm</h2>
            {controls}
            <details className="experiment-guide" open>
              <summary>Nguyên lý & cách thực hành</summary>
              <div>{guide}</div>
            </details>
            <PhysicsLessonSupport />
          </aside>
        )}
        <div className="experiment-main">
          <div className="experiment-instruction">
            <span>Thao tác</span>
            {instruction}
          </div>
          <div className="experiment-stage">{children}</div>
          {playback&&<div className="experiment-playback" role="group" aria-label="Điều khiển phát thí nghiệm"><button className="ui-button ui-button-primary" aria-pressed={playback.running} onClick={playback.onToggle}>{playback.running?<Pause size={18}/>:<Play size={18}/>} {playback.running?(playback.pauseLabel||"Tạm dừng"):(playback.startLabel||"Chạy mô phỏng")}</button>{playback.time!==undefined&&<span className="experiment-playback-time">t = {playback.time.toLocaleString("vi-VN",{maximumFractionDigits:3})} s</span>}{playback.onRate&&<label>Tốc độ <select aria-label="Tốc độ phát mô phỏng" value={playback.rate} onChange={event=>playback.onRate?.(Number(event.target.value))}>{[.5,1,2,5].map(rate=><option key={rate} value={rate}>{rate}×</option>)}</select></label>}<small>Nhấp vùng mô hình · Space để chạy / dừng</small></div>}
          <dl className="experiment-readings">
            {readings.map((r) => (
              <div key={r.label}>
                <dt>{r.label}</dt>
                <dd>
                  {r.value}
                  <small>{r.unit}</small>
                </dd>
              </div>
            ))}
          </dl>
          <div className="experiment-logbar">
            <span>
              Sổ thực hành <b>{records.length}</b>
            </span>
            <button
              onClick={() => setShowRecords(!showRecords)}
              className="text-action"
            >
              Xem số liệu đã ghi
            </button>
            <span className="experiment-model-note">
              Mô hình lý tưởng · Đơn vị SI
            </span>
          </div>
          {showRecords && (
            <Modal wide title={`Sổ thực hành · ${title}`} description="Cuộn ngang để xem đủ cột; số liệu được giữ trong phiên thực hành." onClose={() => setShowRecords(false)}>
            <div className="experiment-records experiment-records-dialog">
              <div>
                <strong>Các lần đo</strong>
                <button
                  className="ui-button"
                  disabled={!records.length}
                  onClick={exportRecords}
                >
                  <Download size={14} />
                  Xuất CSV
                </button>
              </div>
              {records.length ? (
                <div className="experiment-records-scroll" tabIndex={0} role="region" aria-label="Bảng số liệu, có thể cuộn ngang và dọc"><table>
                  <caption className="sr-only">Các lần đo của {title}</caption>
                  <thead>
                    <tr>
                      <th>Lần</th>
                      <th>Thời gian</th>
                      {allReadings.map((r) => (
                        <th key={r.label}>
                          {r.label}
                          {r.unit && ` (${r.unit})`}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {records.map((r, i) => (
                      <tr key={`${i}-${r.time}`}>
                        <td>{i + 1}</td>
                        <td>{r.time}</td>
                        {r.values.map((v, j) => (
                          <td key={j}>{v}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table></div>
              ) : (
                <p>
                  Chọn “Ghi số liệu” để lưu thông số và kết quả hiện tại. Số
                  liệu được giữ trong phiên thực hành này.
                </p>
              )}
            </div>
            </Modal>
          )}
        </div>
      </div>
    </section>
  );
}
