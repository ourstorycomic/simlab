"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { pendulumEnergy } from "@/lib/physics";
import { advancePendulum, PhysicsReadoutClock, type PendulumMotion } from "@/lib/pendulumPresentation";
import PendulumViewport, { type PendulumViewportHandle } from "./PendulumViewport";
import {physicsPlaybackDelta} from "@/lib/physics2dPlayback";
import ExperimentWorkspace, {
  ParameterControl,
} from "@/components/workspace/ExperimentWorkspace";

export default function Pendulum() {
  const [length, setLength] = useState(2),
    [mass, setMass] = useState(2),
    [gravity, setGravity] = useState(9.8),
    [friction, setFriction] = useState(0);
  const [playing, setPlaying] = useState(false),
    [showVectors, setShowVectors] = useState(true),
    [showEnergy, setShowEnergy] = useState(true);
  const [motion, setMotion] = useState({ angle: Math.PI / 4, velocity: 0 });
  const initialMotion = useRef(motion), motionRef = useRef(motion);
  const viewport = useRef<PendulumViewportHandle>(null), readoutClock = useRef(new PhysicsReadoutClock());
  const parameters = useRef({ length, mass, gravity, friction });
  parameters.current = { length, mass, gravity, friction };
  const pause = useCallback(() => { setPlaying(false); setMotion(motionRef.current); }, []);
  const release = useCallback(() => { setMotion(motionRef.current); setPlaying(true); }, []);
  useEffect(() => {
    const hidden = () => { if (document.hidden) pause(); };
    document.addEventListener("visibilitychange", hidden);
    return () => document.removeEventListener("visibilitychange", hidden);
  }, [pause]);
  useEffect(() => {
    if (!playing) return;
    let frame = 0, previous: number | null = null;
    const tick = (time: number) => {
      if (previous !== null) {
        const next = advancePendulum(motionRef.current, parameters.current, physicsPlaybackDelta(previous, time));
        motionRef.current = next;
        viewport.current?.publish(next, time);
        if (readoutClock.current.due(time)) setMotion(next);
      }
      previous = time;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing]);
  const energy = pendulumEnergy(
    motion.angle,
    motion.velocity,
    length,
    mass,
    gravity,
  );
  const setAngle = useCallback((degrees: number) => {
    setPlaying(false);
    const next = { angle: degrees * Math.PI / 180, velocity: 0 };
    motionRef.current = next;
    viewport.current?.clearTrace();
    viewport.current?.publish(next);
    setMotion(next);
  }, []);
  const dragAngle = useCallback((degrees: number) => {
    const next = { angle: degrees * Math.PI / 180, velocity: 0 };
    motionRef.current = next;
    viewport.current?.publish(next);
    if (readoutClock.current.due(performance.now())) setMotion(next);
  }, []);
  const readingsFor = (value: PendulumMotion) => [
    { label: "Góc lệch α", value: (value.angle * 180 / Math.PI).toFixed(1), unit: "°" },
    { label: "Chu kỳ góc nhỏ T₀", value: (2 * Math.PI * Math.sqrt(length / gravity)).toFixed(2), unit: "s" },
    { label: "Tốc độ quả nặng", value: Math.abs(value.velocity * length).toFixed(2), unit: "m/s" },
    { label: "Cơ năng W", value: pendulumEnergy(value.angle, value.velocity, length, mass, gravity).total.toFixed(2), unit: "J" },
  ];
  return (
    <ExperimentWorkspace
      code="VL · 01"
      title="Khảo sát con lắc đơn"
      instruction="Kéo quả nặng đến góc muốn khảo sát rồi thả. Tạm dừng để đọc hoặc ghi số liệu tại một thời điểm."
      parameters={[
        { label: "Chiều dài l", value: String(length), unit: "m" },
        { label: "Khối lượng m", value: String(mass), unit: "kg" },
        { label: "Trọng trường g", value: String(gravity), unit: "m/s²" },
        { label: "Lực cản", value: String(friction), unit: "s⁻¹" },
      ]}
      playback={{running:playing,onToggle:()=>playing?pause():setPlaying(true),startLabel:"Chạy mô phỏng"}}
      getLiveSnapshot={() => [
        { label: "Chiều dài l", value: String(length), unit: "m" },
        { label: "Khối lượng m", value: String(mass), unit: "kg" },
        { label: "Trọng trường g", value: String(gravity), unit: "m/s²" },
        { label: "Lực cản", value: String(friction), unit: "s⁻¹" },
        ...readingsFor(motionRef.current),
      ]}
      onReset={() => {
        setLength(2);
        setMass(2);
        setGravity(9.8);
        setFriction(0);
        setAngle(45);
      }}
      readings={readingsFor(motion)}
      controls={
        <>
          <ParameterControl
            label="Chiều dài dây"
            symbol="l"
            unit="m"
            min={1}
            max={5}
            step={0.1}
            value={length}
            onChange={setLength}
          />
          <ParameterControl
            label="Khối lượng quả nặng"
            symbol="m"
            unit="kg"
            min={0.5}
            max={10}
            step={0.5}
            value={mass}
            onChange={setMass}
          />
          <label className="experiment-select">
            Gia tốc trọng trường
            <select
              aria-label="Gia tốc trọng trường"
              value={gravity}
              onChange={(e) => setGravity(Number(e.target.value))}
            >
              <option value={9.8}>Trái Đất · 9,8 m/s²</option>
              <option value={1.62}>Mặt Trăng · 1,62 m/s²</option>
              <option value={24.79}>Sao Mộc · 24,79 m/s²</option>
              <option value={3.72}>Sao Hỏa · 3,72 m/s²</option>
            </select>
          </label>
          <ParameterControl
            label="Lực cản môi trường"
            unit="s⁻¹"
            min={0}
            max={0.5}
            step={0.01}
            value={friction}
            onChange={setFriction}
          />
          <div onFocusCapture={pause}><ParameterControl
            label="Đặt góc lệch"
            symbol="α · thay đổi sẽ tạm dừng"
            unit="°"
            min={-90}
            max={90}
            value={Number(((motion.angle * 180) / Math.PI).toFixed(1))}
            onChange={setAngle}
          /></div>
          <label className="experiment-check">
            Hiện vectơ lực
            <input
              type="checkbox"
              checked={showVectors}
              onChange={(e) => setShowVectors(e.target.checked)}
            />
          </label>
          <label className="experiment-check">
            Theo dõi năng lượng
            <input
              type="checkbox"
              checked={showEnergy}
              onChange={(e) => setShowEnergy(e.target.checked)}
            />
          </label>
          {showEnergy && (
            <div>
              <div className="energy-meter">
                <div>
                  <span>Động năng</span>
                  <b>{energy.kinetic.toFixed(2)} J</b>
                </div>
                <progress
                  aria-label="Động năng"
                  max={Math.max(0.1, energy.total)}
                  value={energy.kinetic}
                />
              </div>
              <div className="energy-meter is-potential">
                <div>
                  <span>Thế năng</span>
                  <b>{energy.potential.toFixed(2)} J</b>
                </div>
                <progress
                  aria-label="Thế năng"
                  max={Math.max(0.1, energy.total)}
                  value={energy.potential}
                />
              </div>
            </div>
          )}
        </>
      }
      guide={
        <>
          <p>
            Giữ chiều dài, đổi khối lượng và so sánh chu kỳ. Tiếp theo tăng
            chiều dài dây và ghi số liệu.
          </p>
          <span className="formula">T₀ = 2π√(l/g)</span>
          <p>
            T₀ dùng cho góc nhỏ. Mô phỏng tích phân phương trình theo góc thực;
            ở biên độ lớn chu kỳ dài hơn T₀. Lực cản bằng 0 thì tổng cơ năng
            được bảo toàn. Vectơ được thu gọn để dễ đọc.
          </p>
        </>
      }
    >
      <PendulumViewport ref={viewport} initialMotion={initialMotion.current} length={length} mass={mass} gravity={gravity} friction={friction}
        playing={playing} showVectors={showVectors} onDrag={dragAngle} onDragStart={pause} onDragEnd={release}/>
    </ExperimentWorkspace>
  );
}
