"use client";
import React, { forwardRef, memo, useCallback, useEffect, useId, useImperativeHandle, useMemo, useRef, useState } from "react";
import { canvasCoordinates } from "@/lib/canvasCoordinates";
import { pendulumFrame, pendulumLayout, pendulumDragAngle, type PendulumMotion, type PendulumParameters } from "@/lib/pendulumPresentation";

export interface PendulumViewportHandle {
  publish: (motion: PendulumMotion, time?: number) => void;
  clearTrace: () => void;
}
interface Props extends PendulumParameters {
  initialMotion: PendulumMotion;
  playing: boolean;
  showVectors: boolean;
  onDrag: (degrees: number) => void;
  onDragStart: () => void;
  onDragEnd: () => void;
}

/** Frame updates touch only moving SVG attributes; React does not redraw the workspace. */
const PendulumViewport = forwardRef<PendulumViewportHandle, Props>((props, ref) => {
  const svg = useRef<SVGSVGElement>(null), rope = useRef<SVGPathElement>(null), bob = useRef<SVGGElement>(null);
  const weight = useRef<SVGPathElement>(null), weightLabel = useRef<SVGTextElement>(null);
  const tension = useRef<SVGPathElement>(null), tensionLabel = useRef<SVGTextElement>(null), trail = useRef<SVGPolylineElement>(null);
  const motion = useRef(props.initialMotion), drag = useRef<number | null>(null);
  const trace = useRef<{ angle: number; at: number }[]>([]), marker = useId().replace(/:/g, "");
  const [size, setSize] = useState({ width: 900, height: 420 });
  const layout = useMemo(() => pendulumLayout(size.width, size.height), [size]);
  const parameters = useMemo(() => ({ length: props.length, mass: props.mass, gravity: props.gravity, friction: props.friction }), [props.length, props.mass, props.gravity, props.friction]);
  const initial = pendulumFrame(motion.current, parameters, layout);
  const clearTrace = useCallback(() => { trace.current = []; trail.current?.setAttribute("points", ""); }, []);
  const publish = useCallback((next: PendulumMotion, time?: number) => {
    motion.current = next;
    const frame = pendulumFrame(next, parameters, layout);
    rope.current?.setAttribute("d", `M${layout.cx} ${layout.cy}L${frame.x} ${frame.y}`);
    bob.current?.setAttribute("transform", `translate(${frame.x} ${frame.y})`);
    if (props.showVectors) {
      weight.current?.setAttribute("d", `M${frame.x} ${frame.y}v${Math.min(65, parameters.mass * parameters.gravity * 2)}`);
      tension.current?.setAttribute("d", `M${frame.x} ${frame.y}L${frame.tensionX} ${frame.tensionY}`);
      for (const [element, y] of [[weightLabel.current, frame.y + 45], [tensionLabel.current, frame.y - 28]] as const) {
        element?.setAttribute("x", String(frame.labelX)); element?.setAttribute("y", String(y));
      }
      if (tensionLabel.current) tensionLabel.current.textContent = `T = ${frame.tension.toFixed(1)} N`;
    }
    if (time !== undefined && (!trace.current.length || time - trace.current[trace.current.length - 1].at >= 32)) {
      trace.current.push({ angle: next.angle, at: time });
      if (trace.current.length > 64) trace.current.shift();
      trail.current?.setAttribute("points", trace.current.map(point => `${layout.cx + layout.rope * Math.sin(point.angle)},${layout.cy + layout.rope * Math.cos(point.angle)}`).join(" "));
    }
  }, [layout, parameters, props.showVectors]);
  useImperativeHandle(ref, () => ({ publish, clearTrace }), [publish, clearTrace]);
  useEffect(() => { clearTrace(); publish(motion.current); }, [clearTrace, publish]);
  useEffect(() => {
    const element = svg.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      const width = Math.round(entry.contentRect.width), height = Math.round(entry.contentRect.height);
      if (width > 0 && height > 0) setSize(previous => previous.width === width && previous.height === height ? previous : { width, height });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const cancel = () => { if (drag.current !== null) { drag.current = null; props.onDragStart(); } };
  return <svg ref={svg} className="pendulum-viewport" viewBox={`0 0 ${layout.width} ${layout.height}`} role="img"
    aria-label="Con lắc đơn; kéo quả nặng hoặc nhập góc trong bảng thông số"
    onPointerMove={event => {
      if (drag.current !== event.pointerId) return;
      const point = canvasCoordinates(event.clientX, event.clientY, event.currentTarget.getBoundingClientRect(), layout.width, layout.height);
      if (point) props.onDrag(pendulumDragAngle(point.x, point.y, layout));
    }}
    onPointerUp={event => { if (drag.current === event.pointerId) { drag.current = null; props.onDragEnd(); } }}
    onPointerCancel={cancel} onLostPointerCapture={cancel}>
    <defs><marker id={marker} markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6" fill="none" stroke="context-stroke"/></marker></defs>
    <path d={`M${layout.cx} ${layout.cy}v${layout.rope + 15}`} stroke="#bac8bd" strokeDasharray="4 5"/>
    <path d={`M${layout.cx - layout.rope} ${layout.cy}a${layout.rope} ${layout.rope} 0 0 0 ${2 * layout.rope} 0`} fill="none" stroke="#d9e3da"/>
    {[-90, -60, -30, 0, 30, 60, 90].map(angle => { const a = angle * Math.PI / 180; return <g key={angle}>
      <line x1={layout.cx + (layout.rope - 4) * Math.sin(a)} y1={layout.cy + (layout.rope - 4) * Math.cos(a)} x2={layout.cx + (layout.rope + 5) * Math.sin(a)} y2={layout.cy + (layout.rope + 5) * Math.cos(a)} stroke="#abbfaf"/>
      <text x={layout.cx + (layout.rope + 22) * Math.sin(a)} y={layout.cy + 5 + (layout.rope + 22) * Math.cos(a)} textAnchor="middle" fontSize="12" fill="#647b69">{angle}°</text>
    </g>; })}
    <polyline ref={trail} fill="none" stroke="#7d9c87" strokeWidth="1.5" opacity=".4"/>
    <rect x={layout.cx - 30} y={layout.cy - 14} width="60" height="10" rx="2" fill="#d9e1da" stroke="#aab9ad"/>
    <circle cx={layout.cx} cy={layout.cy} r="4" fill="#5a7362"/>
    <path ref={rope} d={`M${layout.cx} ${layout.cy}L${initial.x} ${initial.y}`} stroke="#526b5a" strokeWidth="2"/>
    <g ref={bob} transform={`translate(${initial.x} ${initial.y})`} style={{ cursor: "grab" }} onPointerDown={event => {
      if (!event.isPrimary || event.button !== 0) return;
      drag.current = event.pointerId; props.onDragStart(); clearTrace(); svg.current?.setPointerCapture(event.pointerId);
    }}>
      <circle r={Math.max(24, initial.radius + 12)} fill="transparent"/>
      <circle r={initial.radius} fill="#d9e7da" stroke="#5c8265" strokeWidth="2"/>
      <circle cx={-initial.radius * .25} cy={-initial.radius * .25} r={initial.radius * .3} fill="#f2f6ee" opacity=".7"/>
    </g>
    {props.showVectors && <g strokeWidth="1.5" fontSize="13" pointerEvents="none">
      <path ref={weight} d={`M${initial.x} ${initial.y}v${Math.min(65, props.mass * props.gravity * 2)}`} stroke="#b27655" markerEnd={`url(#${marker})`}/>
      <text ref={weightLabel} x={initial.labelX} y={initial.y + 45} fill="#9c694c">P = {(props.mass * props.gravity).toFixed(1)} N</text>
      <path ref={tension} d={`M${initial.x} ${initial.y}L${initial.tensionX} ${initial.tensionY}`} stroke="#5b8594" markerEnd={`url(#${marker})`}/>
      <text ref={tensionLabel} x={initial.labelX} y={initial.y - 28} fill="#527b89">T = {initial.tension.toFixed(1)} N</text>
    </g>}
    <text x={layout.width - 18} y="22" textAnchor="end" fontSize="12" fill="#526e59">l = {props.length} m</text>
    <text x="18" y={layout.height - 15} fontSize="12" fill="#647b69">{props.playing ? "Đang dao động" : "Kéo và thả để bắt đầu"} · Tỉ lệ minh họa</text>
  </svg>;
});
PendulumViewport.displayName = "PendulumViewport";
export default memo(PendulumViewport);
