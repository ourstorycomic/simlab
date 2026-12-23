"use client";
import React, { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html, Line, OrbitControls, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import type { BookLesson } from "@/lib/books/catalog";
import { advanceBookClock, neutralizationPH } from "@/lib/books/simulation";
import { frameBookScene } from "@/lib/books/framing";
import BookEnvironment from "./BookEnvironment";
import {
  PLANT_CELL_ORGANELLES,
  ANIMAL_CELL_ORGANELLES,
} from "@/components/biology/data/organellesData";

export interface SceneProps {
  lesson: BookLesson;
  value: number;
  playing: boolean;
  selected: number;
  onSelect: (index: number) => void;
  view: number;
  embedded?: boolean;
  onEmbeddedBounds?: (bounds: THREE.Box3) => void;
  onReady?: () => void;
  onGraphicsFailure?: () => void;
  zoom?: number;
}
const blue = "#2454d6",
  orange = "#db663b";
function Ball({
  position,
  radius = 0.12,
  color = blue,
}: {
  position: [number, number, number];
  radius?: number;
  color?: string;
}) {
  return (
    <mesh position={position}>
      <sphereGeometry args={[radius, 24, 16]} />
      <meshStandardMaterial color={color} roughness={0.32} metalness={0.12} />
    </mesh>
  );
}
function Block({
  position,
  size,
  color = "#d4dce8",
}: {
  position: [number, number, number];
  size: [number, number, number];
  color?: string;
}) {
  return (
    <mesh position={position}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.45} metalness={0.2} />
    </mesh>
  );
}
function Marker({
  position,
  index,
  selected,
  onSelect,
  label,
}: {
  position: [number, number, number];
  index: number;
  selected: number;
  onSelect: (index: number) => void;
  label: string;
}) {
  return (
    <Html position={position} center zIndexRange={[12, 1]}>
      <button
        type="button"
        className={`book-model-marker ${selected === index ? "is-selected" : ""}`}
        aria-label={`Khám phá ${label}`}
        onPointerDown={(event) => event.stopPropagation()}
        aria-pressed={selected === index}
        onClick={() => onSelect(index)}
      >
        {index + 1}
      </button>
    </Html>
  );
}
function Pendulum({ value, playing }: Pick<SceneProps, "value" | "playing">) {
  const moving = useRef<THREE.Group>(null),
    t = useRef(0);
  useFrame((_, dt) => {
    t.current = advanceBookClock(t.current, dt, playing);
    if (moving.current)
      moving.current.rotation.z =
        0.174533 * Math.cos(Math.sqrt(9.81 / value) * t.current);
  });
  return (
    <>
      <Block position={[0, -1.32, 0]} size={[3.4, 0.12, 1.2]} color="#c6d4e7" />
      <Block
        position={[-1.2, 0.15, 0]}
        size={[0.08, 3, 0.08]}
        color="#64758b"
      />
      <Block
        position={[-0.55, 1.62, 0]}
        size={[1.45, 0.09, 0.14]}
        color="#64758b"
      />
      <group position={[0, 1.57, 0]} ref={moving}>
        <Line
          points={[
            [0, 0, 0],
            [0, -value, 0],
          ]}
          color="#425269"
          lineWidth={2}
        />
        <Ball position={[0, -value, 0]} radius={0.19} color="#d7a847" />
      </group>
      <Line
        points={[
          [0, 1.57, 0],
          [0, -1.2, 0],
        ]}
        color="#9caec4"
        dashed
        dashSize={0.06}
        gapSize={0.06}
      />
    </>
  );
}
function Spring({ value, playing }: Pick<SceneProps, "value" | "playing">) {
  const coil = useRef<THREE.Group>(null),
    weight = useRef<THREE.Group>(null),
    t = useRef(0);
  const geometry = useMemo(() => {
    const points = Array.from(
      { length: 241 },
      (_, i) =>
        new THREE.Vector3(
          i / 120,
          0.11 * Math.sin((i / 240) * Math.PI * 24),
          0.11 * Math.cos((i / 240) * Math.PI * 24),
        ),
    );
    return new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(points),
      240,
      0.018,
      8,
      false,
    );
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useFrame((_, dt) => {
    t.current = advanceBookClock(t.current, dt, playing);
    const x = 0.3 * Math.cos(Math.sqrt(value / 0.5) * t.current);
    if (coil.current) coil.current.scale.x = 1 + x / 2;
    if (weight.current) weight.current.position.x = 0.4 + x;
  });
  return (
    <>
      <Block position={[0, -0.55, 0]} size={[4.4, 0.12, 1.3]} />
      <Block
        position={[-1.8, -0.05, 0]}
        size={[0.12, 1.1, 0.6]}
        color="#64758b"
      />
      <group position={[-1.75, -0.1, 0]} ref={coil}>
        <mesh geometry={geometry}>
          <meshStandardMaterial
            color="#7388aa"
            metalness={0.7}
            roughness={0.3}
          />
        </mesh>
      </group>
      <group ref={weight} position={[0.4, -0.1, 0]}>
        <Block position={[0, 0, 0]} size={[0.6, 0.6, 0.65]} color={blue} />
        {[-0.18, 0.18].map((x) => (
          <Ball
            key={x}
            position={[x, -0.32, 0.23]}
            radius={0.09}
            color="#4a5869"
          />
        ))}
      </group>
    </>
  );
}
function Circuit({ value, playing }: Pick<SceneProps, "value" | "playing">) {
  const electron = useRef<THREE.Mesh>(null),
    t = useRef(0);
  const points = useMemo<[number, number, number][]>(
    () => [
      [-1.4, 0, 0],
      [-1.4, 1, 0],
      [1.4, 1, 0],
      [1.4, -1, 0],
      [-1.4, -1, 0],
      [-1.4, 0, 0],
    ],
    [],
  );
  const curve = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        points.map((p) => new THREE.Vector3(...p)),
        true,
        "catmullrom",
        0.01,
      ),
    [points],
  );
  useFrame((_, dt) => {
    t.current = advanceBookClock(t.current, (dt * value) / 40, playing);
    if (electron.current)
      electron.current.position.copy(curve.getPointAt(t.current % 1));
  });
  return (
    <>
      <Block position={[0, 0, -0.16]} size={[3.6, 2.8, 0.13]} color="#e0e8f5" />
      <Line points={points} color="#384e70" lineWidth={5} />
      <Block position={[-1.4, 0, 0.05]} size={[0.5, 0.85, 0.3]} color={blue} />
      <Html position={[-1.4, 0, 0.25]} center>
        <span className="book-scene-label">{value} V</span>
      </Html>
      <Block
        position={[0.2, -1, 0.05]}
        size={[0.9, 0.28, 0.26]}
        color="#d9ad66"
      />
      <Html position={[0.2, -0.58, 0.2]} center>
        <span className="book-scene-label">10 Ω</span>
      </Html>
      <mesh ref={electron}>
        <sphereGeometry args={[0.09, 16, 12]} />
        <meshStandardMaterial color={orange} />
      </mesh>
    </>
  );
}
function Refraction({ value }: Pick<SceneProps, "value">) {
  const i = (value * Math.PI) / 180,
    r = Math.asin(Math.sin(i) / 1.33);
  return (
    <>
      <Block
        position={[0, -0.85, -0.12]}
        size={[4.2, 1.7, 0.6]}
        color="#b9dce9"
      />
      <Line
        points={[
          [-2, 0, 0.3],
          [2, 0, 0.3],
        ]}
        color="#5c89b1"
        lineWidth={2}
      />
      <Line
        points={[
          [0, -1.6, 0.4],
          [0, 1.7, 0.4],
        ]}
        color="#7f8d9d"
        dashed
        dashSize={0.1}
        gapSize={0.06}
      />
      <Line
        points={[
          [-1.8 * Math.sin(i), 1.8 * Math.cos(i), 0.4],
          [0, 0, 0.4],
          [1.7 * Math.sin(r), -1.7 * Math.cos(r), 0.4],
        ]}
        color={orange}
        lineWidth={4}
      />
      <Html position={[-1.5, 1.4, 0]}>
        <span className="book-scene-label">Không khí</span>
      </Html>
      <Html position={[-1.5, -1.2, 0.4]}>
        <span className="book-scene-label">Nước · n = 1,33</span>
      </Html>
    </>
  );
}
function Wave({ value, playing }: Pick<SceneProps, "value" | "playing">) {
  const group = useRef<THREE.Group>(null),
    t = useRef(0);
  useFrame((_, dt) => {
    t.current = advanceBookClock(t.current, dt, playing);
    group.current?.children.forEach((child, index) => {
      const x = index / 12 - 2.5;
      child.position.y =
        0.48 * Math.sin(2 * Math.PI * (value * t.current - (x * value) / 2));
    });
  });
  return (
    <>
      <Line
        points={[
          [-2.7, 0, 0],
          [2.7, 0, 0],
        ]}
        color="#b4c2d4"
      />
      <group ref={group}>
        {Array.from({ length: 61 }, (_, i) => (
          <Ball
            key={i}
            position={[i / 12 - 2.5, 0, 0]}
            radius={i === 30 ? 0.11 : 0.055}
            color={i === 30 ? orange : blue}
          />
        ))}
      </group>
    </>
  );
}
function Gas({ value, playing }: Pick<SceneProps, "value" | "playing">) {
  const particles = useRef<THREE.Group>(null),
    t = useRef(0),
    width = 0.6 + value * 0.55;
  useFrame((_, dt) => {
    t.current = advanceBookClock(t.current, dt, playing);
    particles.current?.children.forEach((child, i) => {
      child.position.set(
        (((((i * 0.618 + t.current * 0.24) % 1) + 1) % 1) - 0.5) *
          (width - 0.15),
        Math.sin(i * 7 + t.current * 1.3) * 0.72,
        Math.sin(i * 5.3 + t.current) * 0.4,
      );
    });
  });
  return (
    <>
      <mesh>
        <boxGeometry args={[width, 1.8, 1.1]} />
        <meshStandardMaterial
          color="#92badb"
          transparent
          opacity={0.12}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <Block
        position={[width / 2 + 0.08, 0, 0]}
        size={[0.15, 1.85, 1.16]}
        color="#8193a9"
      />
      <Block
        position={[-width / 2 - 0.05, 0, 0]}
        size={[0.1, 1.85, 1.16]}
        color="#b6c7db"
      />
      <Block position={[0, -0.95, 0]} size={[3.4, 0.12, 1.4]} />
      <group ref={particles}>
        {Array.from({ length: 28 }, (_, i) => (
          <Ball
            key={i}
            position={[0, 0, 0]}
            radius={0.055}
            color={i % 3 ? blue : orange}
          />
        ))}
      </group>
    </>
  );
}
function Atom({ value }: Pick<SceneProps, "value">) {
  return (
    <>
      <group>
        {Array.from({ length: value * 2 }, (_, i) => {
          const a = i * 2.4,
            r = 0.12 + (i % 3) * 0.08;
          return (
            <Ball
              key={i}
              radius={0.12}
              position={[r * Math.cos(a), r * Math.sin(a), 0.12 * Math.sin(i)]}
              color={i % 2 ? "#91a7ca" : orange}
            />
          );
        })}
      </group>
      {[0.85, 1.5].map((r, ring) => (
        <group key={r}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[r, 0.008, 8, 100]} />
            <meshStandardMaterial color="#9eb0ce" />
          </mesh>
          {Array.from({ length: ring ? value - 2 : 2 }, (_, i) => {
            const a = (i / (ring ? value - 2 : 2)) * 2 * Math.PI;
            return (
              <Ball
                key={i}
                position={[r * Math.cos(a), 0, r * Math.sin(a)]}
                radius={0.07}
                color={blue}
              />
            );
          })}
        </group>
      ))}
    </>
  );
}
function Water({ value }: Pick<SceneProps, "value">) {
  return (
    <>
      {[-1, 1].map((side, index) => (
        <group
          key={side}
          position={[side * value * 0.8, index * 0.25, 0]}
          rotation={[0, index * 0.6, 0]}
        >
          <Ball position={[0, 0, 0]} radius={0.3} color="#d2493b" />
          {[-1, 1].map((s) => (
            <React.Fragment key={s}>
              <Line
                points={[
                  [0, 0, 0],
                  [
                    s * 0.7 * Math.sin((52.25 * Math.PI) / 180),
                    0.7 * Math.cos((52.25 * Math.PI) / 180),
                    0,
                  ],
                ]}
                color="#9eafc5"
                lineWidth={7}
              />
              <Ball
                position={[
                  s * 0.7 * Math.sin((52.25 * Math.PI) / 180),
                  0.7 * Math.cos((52.25 * Math.PI) / 180),
                  0,
                ]}
                radius={0.19}
                color="#f6f8ff"
              />
            </React.Fragment>
          ))}
          <Html position={[0, -0.55, 0.1]} center>
            <span className="book-scene-label">H₂O · 104,5°</span>
          </Html>
        </group>
      ))}
    </>
  );
}
function Beaker({
  x,
  color,
  fill = 0.7,
  children,
}: {
  x: number;
  color: string;
  fill?: number;
  children?: React.ReactNode;
}) {
  return (
    <group position={[x, -0.25, 0]}>
      <mesh>
        <cylinderGeometry args={[0.55, 0.5, 1.35, 48, 1, true]} />
        <meshPhysicalMaterial
          color="#ecf3ee"
          transparent
          opacity={0.18}
          side={THREE.DoubleSide}
          roughness={0.09}
          clearcoat={0.7}
          envMapIntensity={0.7}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, -0.65 + fill / 2, 0]}>
        <cylinderGeometry args={[0.49, 0.47, fill, 40]} />
        <meshStandardMaterial
          color={color}
          transparent
          opacity={0.6}
          roughness={0.2}
        />
      </mesh>
      <mesh position={[0, 0.68, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.55, 0.017, 8, 48]} />
        <meshPhysicalMaterial
          color="#d5e0dc"
          transparent
          opacity={0.7}
          roughness={0.15}
          envMapIntensity={0.6}
        />
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <Line
          key={i}
          points={[
            [0.31, i * 0.22 - 0.36, 0.44],
            [0.45, i * 0.22 - 0.36, 0.4],
          ]}
          color="#71829a"
        />
      ))}
      {children}
    </group>
  );
}
function Reaction({ lesson, value }: Pick<SceneProps, "lesson" | "value">) {
  const ratio = value / 100,
    isRedox = lesson.scene === "redox",
    isAcid = lesson.scene === "neutralization";
  const ph = isAcid ? neutralizationPH(value) : 7;
  const color =
    lesson.scene === "copper" || isRedox
      ? "#3fa4cc"
      : isAcid
        ? ph < 6
          ? "#ec9975"
          : ph > 8
            ? "#8c89d9"
            : "#7bbd9d"
        : "#d5e7f2";
  return (
    <>
      <Block position={[0, -1, 0]} size={[4, 0.1, 2]} color="#e1e8f0" />
      <Beaker
        x={-0.95}
        color={color}
        fill={isAcid ? 0.6 + value * 0.018 : 0.75}
      >
        {!isAcid &&
          !isRedox &&
          Array.from({ length: Math.floor(ratio * 48) }, (_, i) => (
            <Ball
              key={i}
              position={[
                Math.sin(i * 2.4) * 0.36,
                -0.58 + Math.floor(i / 12) * 0.06,
                Math.cos(i * 2.4) * 0.36,
              ]}
              radius={0.045}
              color={lesson.scene === "silver" ? "#fcfafa" : "#4bade1"}
            />
          ))}
        {isRedox && (
          <>
            <Block
              position={[0, -0.1, 0]}
              size={[0.17, 1.25, 0.14]}
              color="#84919c"
            />
            {ratio > 0 && (
              <Block
                position={[0, -0.3, 0.085]}
                size={[0.19, 0.65 * ratio, 0.025]}
                color="#b26742"
              />
            )}
          </>
        )}
      </Beaker>
      <Beaker x={1.05} color={isAcid ? "#b3b6e4" : "#e1edf3"} fill={0.7} />
      <Html position={[-0.95, 1.05, 0]} center>
        <span className="book-scene-label">
          {isAcid
            ? "HCl + NaOH"
            : isRedox
              ? "Fe + CuSO₄"
              : lesson.scene === "silver"
                ? "AgNO₃ + NaCl"
                : "CuSO₄ + NaOH"}
        </span>
      </Html>
      <Html position={[1.05, 1.05, 0]} center>
        <span className="book-scene-label">
          {isAcid ? "NaOH 0,01 M" : "Dung dịch thêm vào"}
        </span>
      </Html>
    </>
  );
}
function Osmosis({ value, playing }: Pick<SceneProps, "value" | "playing">) {
  const water = useRef<THREE.Group>(null),
    t = useRef(0);
  useFrame((_, dt) => {
    t.current = advanceBookClock(t.current, dt, playing);
    water.current?.children.forEach((child, i) => {
      const direction = value > 1 ? 1 : value < 1 ? -1 : i % 2 ? 1 : -1;
      child.position.x =
        ((((i / 16 + t.current * 0.13 * direction) % 1) + 1) % 1) * 3.6 - 1.8;
    });
  });
  return (
    <>
      <Block position={[0, 0, -0.3]} size={[4, 2, 0.3]} color="#d7e7f2" />
      <Block position={[0, 0, 0.05]} size={[0.04, 2.1, 0.6]} color="#a9b69e" />
      {[-1, 1].map((side) =>
        Array.from(
          { length: Math.round((side === -1 ? 1 : value) * 8) },
          (_, i) => (
            <Ball
              key={`${side}-${i}`}
              position={[
                side * (0.3 + (i % 3) * 0.5),
                -0.7 + Math.floor(i / 3) * 0.35,
                0.25,
              ]}
              radius={0.075}
              color={orange}
            />
          ),
        ),
      )}
      <group ref={water}>
        {Array.from({ length: 16 }, (_, i) => (
          <Ball
            key={i}
            position={[0, -0.7 + (i % 5) * 0.32, 0.4]}
            radius={0.04}
          />
        ))}
      </group>
      <Html position={[-1.2, 1.3, 0]} center>
        <span className="book-scene-label">Trái · 1 đv</span>
      </Html>
      <Html position={[1.2, 1.3, 0]} center>
        <span className="book-scene-label">Phải · {value} đv</span>
      </Html>
      <Html position={[0, -1.4, 0]} center>
        <span className="book-scene-label">
          {value > 1
            ? "Nước thuần →"
            : value < 1
              ? "← Nước thuần"
              : "Không có dòng thuần"}
        </span>
      </Html>
    </>
  );
}
function BiologicalModel({
  lesson,
  value,
  playing,
  selected,
  onSelect,
  embedded = false,
  onEmbeddedBounds,
  onReady,
}: SceneProps) {
  const { scene } = useGLTF(lesson.model!);
  const { camera, size, controls, invalidate } = useThree();
  const animated = useRef<THREE.Group>(null),
    t = useRef(0);
  const { clone, center, scale, modelBounds } = useMemo(() => {
    const clone = scene.clone(true);
    const box = new THREE.Box3().setFromObject(clone);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const scale = 3 / Math.max(size.x, size.y, size.z);
    const modelBounds = box.clone().translate(center.clone().negate());
    modelBounds.min.multiplyScalar(scale);
    modelBounds.max.multiplyScalar(scale);
    return { clone, center, scale, modelBounds };
  }, [scene]);
  useEffect(() => {
    onReady?.();
  }, [onReady]);
  useEffect(() => {
    if (embedded) onEmbeddedBounds?.(modelBounds);
  }, [embedded, modelBounds, onEmbeddedBounds]);
  useEffect(() => {
    if (embedded) return;
    const frame = frameBookScene(
      lesson.scene,
      size.width / Math.max(1, size.height),
      modelBounds,
    );
    camera.position.copy(frame.position);
    camera.lookAt(frame.target);
    const orbit = controls as unknown as {
      target: THREE.Vector3;
      minDistance: number;
      maxDistance: number;
      update: () => void;
    } | null;
    if (orbit) {
      orbit.target.copy(frame.target);
      orbit.minDistance = 2;
      orbit.maxDistance = frame.position.distanceTo(frame.target) * 2.5;
      orbit.update();
    }
    invalidate();
  }, [
    camera,
    size.width,
    size.height,
    controls,
    modelBounds,
    lesson.scene,
    invalidate,
    embedded,
  ]);
  useFrame((_, dt) => {
    t.current = advanceBookClock(t.current, dt, playing);
    if (animated.current) {
      const pulse =
        lesson.scene === "heart"
          ? 1 + 0.025 * Math.sin(((t.current * value) / 60) * Math.PI * 2)
          : lesson.scene === "lungs"
            ? 1 + 0.045 * Math.sin(((t.current * value) / 60) * Math.PI * 2)
            : 1;
      const zoom = ["plant", "animal"].includes(lesson.scene) ? value : 1;
      animated.current.scale.setScalar(pulse * zoom);
    }
  });
  const organelles =
    lesson.scene === "animal" ? ANIMAL_CELL_ORGANELLES : PLANT_CELL_ORGANELLES;
  const ids =
    lesson.scene === "animal"
      ? ["animal-plasma-membrane", "animal-mitochondrion", "animal-golgi"]
      : lesson.scene === "photosynthesis"
        ? ["chloroplast", "nucleus"]
        : ["chloroplast", "nucleus", "vacuole"];
  return (
    <group ref={animated}>
      <group scale={scale}>
        <group position={center.clone().negate()}>
          <primitive object={clone} />
        </group>
      </group>
      {lesson.hotspots.map((hotspot, i) => {
        const raw = organelles.find((item) => item.id === ids[i])?.hotspots?.[0]
          ?.position;
        const position =
          lesson.scene === "heart" || lesson.scene === "lungs" || !raw
            ? ([i ? 0.8 : -0.65, i ? -0.4 : 0.7, 0.5] as [
                number,
                number,
                number,
              ])
            : (new THREE.Vector3(...raw)
                .sub(center)
                .multiplyScalar(scale)
                .toArray() as [number, number, number]);
        return (
          <Marker
            key={hotspot.label}
            position={position}
            index={i}
            selected={selected}
            onSelect={onSelect}
            label={hotspot.label}
          />
        );
      })}
      {lesson.scene === "photosynthesis" && (
        <directionalLight
          position={[1, 3, 1]}
          intensity={value / 50}
          color="#f4dc85"
        />
      )}
    </group>
  );
}
class ModelBoundary extends React.Component<
  { children: React.ReactNode; onFailure?: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFailure?.();
  }
  render() {
    return this.state.failed ? (
      <Html center>
        <p className="book-scene-status">
          Chưa tải được mô hình. Dùng hình 2D hoặc tải lại trang để thử lại.
        </p>
      </Html>
    ) : (
      this.props.children
    );
  }
}
export function BookModelContent(props: SceneProps) {
  const { lesson, value, playing } = props;
  if (lesson.model)
    return (
      <ModelBoundary key={lesson.id} onFailure={props.onGraphicsFailure}>
        <Suspense
          fallback={
            <Html center>
              <p className="book-scene-status" role="status">
                Đang tải mô hình chi tiết…
              </p>
            </Html>
          }
        >
          <BiologicalModel {...props} />
        </Suspense>
      </ModelBoundary>
    );
  switch (lesson.scene) {
    case "pendulum":
      return <Pendulum value={value} playing={playing} />;
    case "spring":
      return <Spring value={value} playing={playing} />;
    case "circuit":
      return <Circuit value={value} playing={playing} />;
    case "refraction":
      return <Refraction value={value} />;
    case "waves":
      return <Wave value={value} playing={playing} />;
    case "gas":
      return <Gas value={value} playing={playing} />;
    case "atom":
      return (
        <group rotation={[Math.PI / 2, 0, 0]}>
          <Atom value={value} />
        </group>
      );
    case "water":
      return <Water value={value} />;
    case "osmosis":
      return <Osmosis value={value} playing={playing} />;
    default:
      return <Reaction lesson={lesson} value={value} />;
  }
}
function ResetCamera({ view, lesson }: { view: number; lesson: BookLesson }) {
  const { camera, size, controls, invalidate } = useThree();
  useEffect(() => {
    if (lesson.model) return;
    const frame = frameBookScene(
      lesson.scene,
      size.width / Math.max(1, size.height),
    );
    camera.position.copy(frame.position);
    camera.lookAt(frame.target);
    const orbit = controls as unknown as {
      target: THREE.Vector3;
      minDistance: number;
      maxDistance: number;
      update: () => void;
    } | null;
    if (orbit) {
      orbit.target.copy(frame.target);
      orbit.minDistance = 2;
      orbit.maxDistance = frame.position.distanceTo(frame.target) * 2.5;
      orbit.update();
    }
    invalidate();
  }, [view, camera, size.width, size.height, controls, invalidate, lesson]);
  return null;
}
export default function BookScene(props: SceneProps) {
  const [visible, setVisible] = React.useState(true);
  useEffect(() => {
    const update = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);
  return (
    <Canvas
      key={props.lesson.id}
      dpr={[1, 1.5]}
      frameloop={props.playing && visible ? "always" : "demand"}
      camera={{ position: [0, 1.4, 5.4], fov: 43 }}
      gl={{ antialias: true, powerPreference: "low-power" }}
    >
      <color attach="background" args={["#edf3fb"]} />
      <BookEnvironment />
      <ambientLight intensity={1.8} />
      <directionalLight position={[3, 5, 4]} intensity={2.5} />
      <directionalLight position={[-3, 1, -2]} intensity={1} />
      <BookModelContent key={props.view} {...props} />
      <SceneViewport
        zoom={props.zoom ?? 1}
        onReady={props.lesson.model ? undefined : props.onReady}
      />
      <ResetCamera view={props.view} lesson={props.lesson} />
      <OrbitControls
        key={props.view}
        autoRotate={
          props.playing &&
          [
            "plant",
            "animal",
            "photosynthesis",
            "atom",
            "water",
            "refraction",
          ].includes(props.lesson.scene)
        }
        autoRotateSpeed={0.7}
        makeDefault
        enablePan={false}
        minDistance={3}
        maxDistance={10}
        target={[0, 0.1, 0]}
        enableDamping
        dampingFactor={0.12}
      />
    </Canvas>
  );
}

function SceneViewport({
  zoom,
  onReady,
}: {
  zoom: number;
  onReady?: () => void;
}) {
  const { camera, invalidate } = useThree();
  const notified = useRef(false);
  useEffect(() => {
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.zoom = zoom;
      camera.updateProjectionMatrix();
      invalidate();
    }
  }, [camera, zoom, invalidate]);
  useFrame(({ gl }) => {
    if (!notified.current && gl.info.render.calls > 0 && onReady) {
      notified.current = true;
      onReady();
    }
  });
  return null;
}
