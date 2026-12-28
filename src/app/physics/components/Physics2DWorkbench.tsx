"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { LineChart } from "lucide-react";
import ExperimentWorkspace, {
  ParameterControl,
} from "@/components/workspace/ExperimentWorkspace";
import {
  PHYSICS_2D_DYNAMIC,
  physics2DDefaults,
  normalizePhysics2DParameters,
  type Physics2DLesson,
} from "@/lib/physics2dCatalog";
import {
  evaluatePhysics2D,
  physics2DDuration,
  stepPhysics2D,
} from "@/lib/physics2d";
import { initialSimulation, formatReading } from "@/lib/physicsStudio";
import Physics2DViewport, {type Physics2DViewportHandle} from "./Physics2DViewport";
import { PHYSICS_SWEEP_SECONDS,physicsPlaybackDelta,physicsSweepVariable,physicsSweepValue } from "@/lib/physics2dPlayback";
import {retunePhysicsState} from "@/lib/physicsLiveParameters";

export default function Physics2DWorkbench({
  lesson,
}: {
  lesson: Physics2DLesson;
}) {
  const [p, setP] = useState(() => physics2DDefaults(lesson.id)),
    [state, setState] = useState(() => initialSimulation(p));
  const [running, setRunning] = useState(false),
    [rate, setRate] = useState(1),
    [graph, setGraph] = useState(false);
  const live = useRef(state), parametersRef=useRef(p);
  const initial=useRef({state,p});
  const viewport=useRef<Physics2DViewportHandle>(null);
  const dynamic=PHYSICS_2D_DYNAMIC.has(lesson.id), sweep=physicsSweepVariable(lesson.id);
  const end=dynamic?physics2DDuration(lesson.id,p):PHYSICS_SWEEP_SECONDS;
  const publish=useCallback(()=>{
    setState(live.current);setP(parametersRef.current);
    viewport.current?.publish(live.current,parametersRef.current);
  },[]);
  const reset=useCallback(()=>{setRunning(false);live.current=initialSimulation(parametersRef.current);publish();},[publish]);
  const set=useCallback((key:string,value:number)=>{
    const before=parametersRef.current;
    const next=normalizePhysics2DParameters(lesson.id,{...before,[key]:value});
    if(next[key]===before[key])return;
    parametersRef.current=next;
    live.current=retunePhysicsState(lesson.id,before,next,live.current,key);publish();
  },[lesson.id,publish]);
  const toggle=()=>{
    if(running){setRunning(false);publish();return;}
    if(live.current.time>=end-1e-9||(!dynamic&&live.current.time===0)){
      live.current=initialSimulation(parametersRef.current);
      const start=physicsSweepValue(lesson.id,0);
      if(!dynamic&&start)parametersRef.current={...parametersRef.current,[start.key]:start.value};
      publish();
    }
    setRunning(true);
  };
  useEffect(()=>{
    if(!running)return;
    let frame=0,last=0,lastRead=0;
    const tick=(now:number)=>{
      if(last){
        const dt=physicsPlaybackDelta(last,now,rate);
        const next=dynamic?stepPhysics2D(lesson.id,parametersRef.current,live.current,dt):{...live.current,time:Math.min(end,live.current.time+dt)};
        live.current=next;
        const sample=!dynamic?physicsSweepValue(lesson.id,next.time):null;
        if(sample)parametersRef.current={...parametersRef.current,[sample.key]:sample.value};
        viewport.current?.publish(next,parametersRef.current);
        if(now-lastRead>=100||next.time>=end-1e-9){setState(next);if(!dynamic)setP(parametersRef.current);lastRead=now;}
        if(next.time>=end-1e-9){setRunning(false);return;}
      }
      last=now;frame=requestAnimationFrame(tick);
    };
    frame=requestAnimationFrame(tick);
    return()=>cancelAnimationFrame(frame);
  },[running,lesson.id,rate,end,dynamic]);
  useEffect(()=>{
    const pause=()=>{if(document.hidden){setRunning(false);publish();}};
    document.addEventListener("visibilitychange",pause);
    return()=>document.removeEventListener("visibilitychange",pause);
  },[publish]);
  const result = evaluatePhysics2D(lesson.id, p, state);
  return (
    <ExperimentWorkspace
      code={`VL2D-${lesson.id}`}
      title={lesson.title}
      instruction={
        dynamic
          ? "Đổi thông số ngay khi đang chạy. Đổi điều kiện ban đầu của bài chuyển động sẽ bắt đầu lượt mới và tiếp tục chạy; kéo thanh thời gian để tạm dừng đo."
          : lesson.id === "gas"
            ? "Chạy khảo sát để nén/giãn khí, hoặc kéo piston. Mở Đồ thị để khảo sát P–V khi giữ nhiệt độ và lượng khí."
            : `Chạy khảo sát để tự thay đổi ${sweep?.label.toLowerCase()||"thông số"}, hoặc chỉnh thủ công. So sánh sơ đồ, đồ thị rồi ghi số liệu.`
      }
      parameters={[
        ...lesson.variables.map((v) => ({
          label: v.label,
          value: String(p[v.key]),
          unit: v.unit,
        })),
        ...(dynamic
          ? [
              {
                label:
                  lesson.id === "waves"
                    ? "Thời gian hiển thị (chậm 20×)"
                    : "Thời gian mô phỏng",
                value: formatReading(state.time, 6),
                unit: "s",
              },
            ]
          : []),
      ]}
      readings={result.readings.map((r) => ({
        label: r.label,
        value: formatReading(r.value, r.digits ?? 2),
        unit: r.unit,
      }))}
      actions={
        <>
          <button
            className="ui-button"
            aria-pressed={graph}
            onClick={() => setGraph(!graph)}
          >
            <LineChart size={15} />
            <span className="physics-action-label">
              {graph ? "Xem sơ đồ" : "Đồ thị"}
            </span>
          </button>
        </>
      }
      playback={{running,onToggle:toggle,startLabel:dynamic?(state.time>=end-1e-9?"Chạy lại":"Chạy mô phỏng"):`Chạy khảo sát${sweep?" · "+sweep.label:""}`,pauseLabel:dynamic?"Tạm dừng":"Tạm dừng khảo sát",time:state.time,duration:end,rate,onRate:setRate}}
      getLiveSnapshot={()=>{
        const values=parametersRef.current,latest=evaluatePhysics2D(lesson.id,values,live.current);
        return [...lesson.variables.map(v=>({label:v.label,value:String(values[v.key]),unit:v.unit})),...(dynamic?[{label:lesson.id==="waves"?"Thời gian hiển thị (chậm 20×)":"Thời gian mô phỏng",value:formatReading(live.current.time,6),unit:"s"}]:[]),...latest.readings.map(r=>({label:r.label,value:formatReading(r.value,r.digits??2),unit:r.unit}))];
      }}
      onReset={()=>{parametersRef.current=physics2DDefaults(lesson.id);reset();}}
      controls={
        <>
          {lesson.variables.map((v) =>
            v.options ? (
              <label className="experiment-select" key={v.key}>
                {v.label}
                <select
                  value={p[v.key]}
                  aria-label={v.label}
                  onChange={(e) => set(v.key, Number(e.target.value))}
                >
                  {v.options.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <ParameterControl
                key={v.key}
                label={v.label}
                unit={v.unit}
                value={p[v.key]}
                min={v.min}
                max={v.max}
                step={v.step}
                onChange={(value) => set(v.key, value)}
              />
            ),
          )}
          {dynamic && (
            <div className="physics-time-controls">
              <label>
                Thời gian t <strong>{formatReading(state.time, 3)} s</strong>
                <input
                  type="range"
                  min={0}
                  max={end}
                  step={end / 1000}
                  value={state.time}
                  aria-label="Tua thời gian thí nghiệm"
                  onChange={(e) => {
                    setRunning(false);
                    const s = { ...live.current, time: Number(e.target.value) };
                    live.current = s;
                    publish();
                  }}
                />
              </label>
            </div>
          )}
        </>
      }
      guide={
        <>
          <p>{lesson.question}</p>
          <span className="formula">{lesson.formula}</span>
          <p>{lesson.assumptions}</p>
        </>
      }
    >
      <Physics2DViewport ref={viewport} id={lesson.id} initialState={initial.current.state} initialParameters={initial.current.p} graph={graph} onSet={set}/>
    </ExperimentWorkspace>
  );
}
