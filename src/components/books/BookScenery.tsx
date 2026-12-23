"use client";
import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import type { BookSubject } from "@/lib/books/catalog";

/** Small, independent study exhibits around the book, kept outside its pages. */
export default function BookScenery({
  subject,
  playing,
}: {
  subject: BookSubject;
  playing: boolean;
}) {
  const exhibits = useRef<THREE.Group>(null);
  const clock = useRef(0);
  useFrame((_, dt) => {
    if (!playing || !exhibits.current) return;
    clock.current += Math.min(dt, 0.05);
    exhibits.current.position.y = Math.sin(clock.current * 0.65) * 0.07;
  });
  const curves = useMemo(
    () =>
      [-1, 1].map(
        (side) =>
          new THREE.CatmullRomCurve3(
            Array.from({ length: 65 }, (_, i) => {
              const t = i / 64;
              return new THREE.Vector3(
                side * 0.43 * Math.cos(t * Math.PI * 3),
                t * 2.3,
                side * 0.43 * Math.sin(t * Math.PI * 3),
              );
            }),
          ),
      ),
    [],
  );
  return (
    <group>
      <RoundedBox
        args={[16.2, 0.24, 11.7]}
        radius={0.18}
        smoothness={3}
        position={[0, -0.59, -0.3]}
        receiveShadow
      >
        <meshStandardMaterial color="#d0dace" roughness={0.98} />
      </RoundedBox>
      <RoundedBox
        args={[15.9, 0.018, 11.4]}
        radius={0.12}
        smoothness={2}
        position={[0, -0.458, -0.3]}
        receiveShadow
      >
        <meshStandardMaterial color="#e8ede3" roughness={1} />
      </RoundedBox>
      <group position={[-6.6, -0.43, 2.1]} rotation={[0, -0.24, 0]}>
        <RoundedBox
          args={[1.45, 0.14, 2.05]}
          radius={0.05}
          smoothness={2}
          castShadow
        >
          <meshStandardMaterial color="#315b4e" roughness={1} />
        </RoundedBox>
        <mesh position={[0.03, 0.08, -0.02]} receiveShadow>
          <boxGeometry args={[1.29, 0.03, 1.86]} />
          <meshStandardMaterial color="#fffcef" roughness={1} />
        </mesh>
        {Array.from({ length: 7 }, (_, i) => (
          <mesh key={i} position={[0, 0.1, -0.61 + i * 0.17]}>
            <boxGeometry args={[0.9, 0.002, 0.009]} />
            <meshBasicMaterial color="#c9d2c5" />
          </mesh>
        ))}
        <mesh
          position={[0.4, 0.18, 0]}
          rotation={[Math.PI / 2, 0, -0.1]}
          castShadow
        >
          <cylinderGeometry args={[0.036, 0.036, 1.7, 12]} />
          <meshStandardMaterial
            color="#bd8b4d"
            metalness={0.5}
            roughness={0.4}
          />
        </mesh>
      </group>
      <group position={[6.3, -0.39, 2.25]} rotation={[0, -0.2, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.65, 0.65, 0.12, 40]} />
          <meshStandardMaterial color="#edf1e9" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.33, 0]} castShadow>
          <cylinderGeometry args={[0.34, 0.28, 0.55, 32, 1, true]} />
          <meshPhysicalMaterial
            color="#fff6dc"
            roughness={0.3}
            transparent
            opacity={0.55}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[0, 0.15, 0]}>
          <cylinderGeometry args={[0.29, 0.27, 0.15, 32]} />
          <meshStandardMaterial color="#7e9e82" roughness={0.65} />
        </mesh>
        <mesh position={[0, 1, 0]} rotation={[0.3, 0, -0.35]} castShadow>
          <sphereGeometry args={[0.22, 20, 16]} />
          <meshStandardMaterial color="#668a64" roughness={0.7} />
        </mesh>
        <mesh position={[0.18, 0.7, 0]} rotation={[0, 0, -0.55]} castShadow>
          <sphereGeometry args={[0.2, 20, 16]} />
          <meshStandardMaterial color="#91a77a" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.65, 0]}>
          <cylinderGeometry args={[0.02, 0.035, 0.85, 10]} />
          <meshStandardMaterial color="#4a6e47" />
        </mesh>
      </group>
      <group ref={exhibits}>
        <ExhibitStand
          position={[-6.35, -0.41, -2.3]}
          title={
            subject === "biology"
              ? "ADN · CẤU TRÚC XOẮN KÉP"
              : "DỤNG CỤ THÍ NGHIỆM"
          }
        >
          {subject === "biology" ? (
            <group position={[0, 0.3, 0]} rotation={[0, 0.3, 0]}>
              {curves.map((curve, i) => (
                <mesh key={i} castShadow>
                  <tubeGeometry args={[curve, 64, 0.045, 8, false]} />
                  <meshStandardMaterial
                    color={i ? "#c18d69" : "#397b72"}
                    roughness={0.5}
                  />
                </mesh>
              ))}
              {Array.from({ length: 12 }, (_, i) => {
                const t = i / 11,
                  a = t * Math.PI * 3;
                return (
                  <mesh
                    key={i}
                    position={[0, t * 2.3, 0]}
                    rotation={[0, -a, Math.PI / 2]}
                  >
                    <cylinderGeometry args={[0.024, 0.024, 0.86, 8]} />
                    <meshStandardMaterial
                      color={i % 2 ? "#dbc48d" : "#90b5a2"}
                    />
                  </mesh>
                );
              })}
            </group>
          ) : (
            <group position={[0, 0.24, 0]}>
              <Flask x={-0.35} height={1.5} color="#719eae" />
              <Flask x={0.36} height={1.15} color="#c39661" />
            </group>
          )}
        </ExhibitStand>
        <ExhibitStand
          position={[6.25, -0.41, -2.25]}
          title={
            subject === "biology" ? "MẪU VẬT · QUAN SÁT" : "PHÂN TỬ · LIÊN KẾT"
          }
        >
          {subject === "biology" ? (
            <group position={[0, 1.2, 0]} rotation={[0.35, 0.5, 0.1]}>
              <mesh scale={[1, 0.6, 0.8]} castShadow>
                <sphereGeometry args={[0.73, 32, 20]} />
                <meshStandardMaterial
                  color="#acc99b"
                  roughness={0.7}
                  transparent
                  opacity={0.65}
                />
              </mesh>
              <mesh>
                <sphereGeometry args={[0.24, 24, 16]} />
                <meshStandardMaterial color="#85648f" roughness={0.6} />
              </mesh>
              {[-1, 1].map((side) => (
                <mesh
                  key={side}
                  position={[side * 0.43, 0.09, 0]}
                  scale={[1, 0.55, 0.6]}
                >
                  <sphereGeometry args={[0.17, 20, 12]} />
                  <meshStandardMaterial color="#6a8d5d" />
                </mesh>
              ))}
            </group>
          ) : (
            <group position={[0, 1.2, 0]} rotation={[0.3, 0.4, 0.15]}>
              <mesh castShadow>
                <sphereGeometry args={[0.36, 28, 20]} />
                <meshStandardMaterial color="#bc6251" roughness={0.4} />
              </mesh>
              {[-1, 1].map((side) => (
                <group key={side} rotation={[0, 0, side * 0.92]}>
                  <mesh position={[0, -0.42, 0]}>
                    <cylinderGeometry args={[0.055, 0.055, 0.85, 12]} />
                    <meshStandardMaterial
                      color="#aab4af"
                      metalness={0.4}
                      roughness={0.4}
                    />
                  </mesh>
                  <mesh position={[0, -0.85, 0]} castShadow>
                    <sphereGeometry args={[0.23, 24, 16]} />
                    <meshStandardMaterial color="#faf8ed" roughness={0.45} />
                  </mesh>
                </group>
              ))}
            </group>
          )}
        </ExhibitStand>
      </group>
    </group>
  );
}

function ExhibitStand({
  position,
  title,
  children,
}: {
  position: [number, number, number];
  title: string;
  children: React.ReactNode;
}) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 80;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#315849";
    ctx.fillRect(0, 0, 512, 80);
    ctx.fillStyle = "#f9faee";
    ctx.textAlign = "center";
    ctx.font = '600 23px "SimLab Sans", sans-serif';
    ctx.fillText(title, 256, 49);
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    return map;
  }, [title]);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <group position={position}>
      <mesh position={[0, 0.11, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[0.95, 1.04, 0.22, 48]} />
        <meshStandardMaterial color="#f6f2e6" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.225, 0]}>
        <cylinderGeometry args={[0.91, 0.91, 0.012, 48]} />
        <meshStandardMaterial color="#d8e2d3" roughness={1} />
      </mesh>
      {children}
      <mesh position={[0, 0.24, 0.75]} rotation={[-Math.PI / 3, 0, 0]}>
        <planeGeometry args={[1.66, 0.26]} />
        <meshStandardMaterial map={texture} roughness={1} />
      </mesh>
    </group>
  );
}
function Flask({
  x,
  height,
  color,
}: {
  x: number;
  height: number;
  color: string;
}) {
  const profile = useMemo(
    () => [
      new THREE.Vector2(0.05, 0),
      new THREE.Vector2(0.32, 0.03),
      new THREE.Vector2(0.33, 0.14),
      new THREE.Vector2(0.11, height * 0.65),
      new THREE.Vector2(0.1, height),
      new THREE.Vector2(0.13, height + 0.02),
    ],
    [height],
  );
  return (
    <group position={[x, 0.02, 0]}>
      <mesh castShadow>
        <latheGeometry args={[profile, 32]} />
        <meshPhysicalMaterial
          color="#e8eeea"
          transparent
          opacity={0.28}
          roughness={0.15}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, 0.17, 0]}>
        <cylinderGeometry args={[0.24, 0.29, 0.27, 32]} />
        <meshStandardMaterial
          color={color}
          transparent
          opacity={0.8}
          roughness={0.4}
        />
      </mesh>
      <mesh position={[0, height + 0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.11, 0.018, 8, 32]} />
        <meshStandardMaterial color="#dce5df" />
      </mesh>
    </group>
  );
}
