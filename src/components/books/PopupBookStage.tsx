"use client";
import React, {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Canvas,
  useFrame,
  useThree,
  type ThreeEvent,
} from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import type { ScienceBook } from "@/lib/books/catalog";
import { BookModelContent } from "./BookScene";
import BookPaper, { type BookPaperProps } from "./BookPaper";
import { bookSceneBounds } from "@/lib/books/framing";
import { getBookReading } from "@/lib/books/simulation";
import {
  BOOK_PAGE_WIDTH as W,
  BOOK_PAGE_DEPTH as D,
  bookTurnProgress,
  turningPaperPoint,
  bookPopupScale,
  popupCameraFrame,
  type BookCameraView,
  type BookSpread,
} from "@/lib/books/popupBook";

export interface BookTurn {
  token: number;
  direction: -1 | 1;
  from: BookSpread;
  to: BookSpread;
}
interface PopupStageProps extends BookPaperProps {
  modelRevision: number;
  book: ScienceBook;
  open: boolean;
  cameraView: BookCameraView;
  value: number;
  playing: boolean;
  selected: number;
  zoom: number;
  turn: BookTurn | null;
  onSelect: (index: number) => void;
  onMidTurn: (token: number) => void;
  onTurnDone: (token: number) => void;
  onReady: () => void;
  onGraphicsFailure: () => void;
}
function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 30,
) {
  let line = "",
    row = 0;
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > maxWidth && line) {
      ctx.fillText(line, x, y + row++ * lineHeight);
      line = word;
      if (row >= maxLines) return;
    } else line = next;
  }
  if (row < maxLines) ctx.fillText(line, x, y + row * lineHeight);
}
function paperTexture(book: ScienceBook, spread: BookSpread, cover = false) {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = cover ? book.color : "#fbf4e5";
  ctx.fillRect(0, 0, 768, 1024);
  ctx.strokeStyle = cover ? "#ffffff50" : "#9e8a6230";
  ctx.lineWidth = 2;
  ctx.strokeRect(40, 40, 688, 944);
  ctx.fillStyle = cover ? "#ffedc8" : "#807359";
  ctx.font = '600 19px "SimLab Sans", sans-serif';
  ctx.fillText(
    cover
      ? "SIMLAB / SÁCH THỰC HÀNH"
      : `${book.title.toLocaleUpperCase("vi")} / ${spread.lesson.chapter}`,
    72,
    94,
  );
  ctx.fillStyle = cover ? "#fff8e9" : "#253951";
  ctx.font = `700 ${cover ? 75 : 38}px "SimLab Sans", sans-serif`;
  wrapText(
    ctx,
    cover ? book.title : spread.lesson.title,
    72,
    cover ? 270 : 175,
    610,
    cover ? 96 : 52,
    3,
  );
  if (cover) {
    ctx.font = '400 25px "SimLab Sans", sans-serif';
    wrapText(ctx, book.subtitle, 72, 440, 590, 42);
    ctx.strokeStyle = "#ffffff65";
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(390, 650, 170, 54, (i * Math.PI) / 3, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = "#f4c566";
    ctx.beginPath();
    ctx.arc(390, 650, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = '600 19px "SimLab Sans", sans-serif';
    ctx.fillStyle = "#ffedc8";
    ctx.fillText("ĐỌC · LẬT TRANG · KHÁM PHÁ", 72, 925);
  } else {
    ctx.font = '400 23px "SimLab Sans", sans-serif';
    ctx.fillStyle = "#59604f";
    wrapText(
      ctx,
      spread.lesson.paragraphs[spread.leaf === 1 ? 1 : 0],
      72,
      355,
      610,
      39,
      12,
    );
    ctx.font = '600 23px "SimLab Sans", sans-serif';
    ctx.fillStyle = book.color;
    wrapText(ctx, spread.lesson.formula, 72, 850, 610, 35, 2);
    ctx.fillStyle = "#807359";
    ctx.font = '400 19px "SimLab Sans", sans-serif';
    ctx.fillText(String(spread.index * 2 + 1).padStart(2, "0"), 670, 955);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}
function Cover({ book, spread }: { book: ScienceBook; spread: BookSpread }) {
  const texture = useMemo(
    () => paperTexture(book, spread, true),
    [book, spread],
  );
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <mesh
      position={[-W / 2 - 0.035, -0.29, 0]}
      rotation={[Math.PI / 2, 0, Math.PI]}
    >
      <planeGeometry args={[W + 0.15, D + 0.15]} />
      <meshStandardMaterial map={texture} roughness={0.72} />
    </mesh>
  );
}
function CurledLeaf({
  book,
  turn,
  onMidTurn,
  onTurnDone,
}: Pick<PopupStageProps, "book" | "turn" | "onMidTurn" | "onTurnDone">) {
  const { invalidate } = useThree();
  const started = useRef<number | null>(null),
    halfway = useRef(false),
    finished = useRef(false);
  const reduced = useRef(false);
  useEffect(() => {
    reduced.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
  }, []);
  const geometry = useMemo(() => new THREE.PlaneGeometry(W, D, 40, 18), []);
  const original = useMemo(
    () => new Float32Array(geometry.attributes.position.array),
    [geometry],
  );
  const front = useMemo(
    () => (turn ? paperTexture(book, turn.from) : null),
    [book, turn],
  );
  const back = useMemo(
    () => (turn ? paperTexture(book, turn.to) : null),
    [book, turn],
  );
  useEffect(() => {
    started.current = null;
    halfway.current = false;
    finished.current = false;
    invalidate();
  }, [turn, invalidate]);
  useEffect(
    () => () => {
      geometry.dispose();
    },
    [geometry],
  );
  useEffect(
    () => () => {
      front?.dispose();
      back?.dispose();
    },
    [front, back],
  );
  useFrame(() => {
    if (!turn || finished.current) return;
    const now = performance.now();
    if (started.current === null) started.current = now;
    const progress = bookTurnProgress(now, started.current, reduced.current),
      attribute = geometry.attributes.position;
    for (let i = 0; i < attribute.count; i++) {
      const point = turningPaperPoint(
        original[i * 3] + W / 2,
        -original[i * 3 + 1],
        progress,
        turn.direction,
      );
      attribute.setXYZ(i, ...point);
    }
    attribute.needsUpdate = true;
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
    if (progress >= 0.5 && !halfway.current) {
      halfway.current = true;
      onMidTurn(turn.token);
    }
    if (progress >= 1 && !finished.current) {
      finished.current = true;
      onTurnDone(turn.token);
    } else invalidate();
  });
  if (!turn) return null;
  return (
    <group>
      <mesh geometry={geometry} castShadow>
        <meshStandardMaterial
          map={front}
          side={THREE.FrontSide}
          roughness={0.92}
        />
      </mesh>
      <mesh geometry={geometry} castShadow>
        <meshStandardMaterial
          map={back}
          side={THREE.BackSide}
          roughness={0.92}
        />
      </mesh>
    </group>
  );
}
function BookCamera({ view }: { view: BookCameraView | "cover" }) {
  const { size, camera, invalidate } = useThree();
  const target = useRef(new THREE.Vector3());
  const frame = useMemo(
    () => popupCameraFrame(size.width / Math.max(1, size.height), view),
    [size.width, size.height, view],
  );
  const snap = useRef(true);
  useEffect(() => {
    invalidate();
  }, [frame, invalidate]);
  useFrame((_, dt) => {
    const factor =
      snap.current ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? 1
        : 1 - Math.exp(-dt * 8);
    camera.position.lerp(frame.position, factor);
    target.current.lerp(frame.target, factor);
    camera.lookAt(target.current);
    snap.current = false;
    if (
      camera.position.distanceToSquared(frame.position) > 0.00001 ||
      target.current.distanceToSquared(frame.target) > 0.00001
    )
      invalidate();
  });
  return null;
}
function FirstDraw({ onReady }: { onReady: () => void }) {
  const sent = useRef(false);
  const { invalidate } = useThree();
  useFrame(({ gl }) => {
    if (!sent.current) {
      if (gl.info.render.calls > 0) {
        sent.current = true;
        queueMicrotask(onReady);
      } else invalidate();
    }
  });
  return null;
}
function PhysicalBook(props: PopupStageProps & { onOpenSettled: () => void }) {
  const { book, spread, open, turn, playing, zoom, value } = props;
  const [hasOpened, setHasOpened] = useState(open);
  useEffect(() => {
    if (open) setHasOpened(true);
  }, [open]);
  const [loadedBounds, setLoadedBounds] = useState<{
    id: string;
    box: THREE.Box3;
  } | null>(null);
  const acceptBounds = useCallback(
    (box: THREE.Box3) => setLoadedBounds({ id: spread.lesson.id, box }),
    [spread.lesson.id],
  );
  const left = useRef<THREE.Group>(null),
    model = useRef<THREE.Group>(null),
    opening = useRef(0),
    turnStart = useRef<number | null>(null);
  const spin = useRef<THREE.Group>(null),
    drag = useRef<{ x: number; id: number } | null>(null);
  const { invalidate, gl } = useThree();
  const notifiedOpen = useRef(false);
  useEffect(() => {
    turnStart.current = null;
    if (!open) notifiedOpen.current = false;
    invalidate();
  }, [turn, open, invalidate]);
  useFrame((_, dt) => {
    const previous = opening.current;
    opening.current = window.matchMedia("(prefers-reduced-motion: reduce)")
      .matches
      ? open
        ? 1
        : 0
      : THREE.MathUtils.damp(previous, open ? 1 : 0, 7, dt);
    if (Math.abs(opening.current - (open ? 1 : 0)) < 0.001)
      opening.current = open ? 1 : 0;
    if (open && opening.current === 1 && !notifiedOpen.current) {
      notifiedOpen.current = true;
      queueMicrotask(props.onOpenSettled);
    }
    if (left.current)
      left.current.rotation.z = -Math.PI * (1 - opening.current);
    if (turn && turnStart.current === null)
      turnStart.current = performance.now();
    const t = turn
      ? bookTurnProgress(performance.now(), turnStart.current!)
      : 1;
    if (model.current)
      model.current.scale.setScalar(
        opening.current * opening.current * bookPopupScale(t) * zoom,
      );
    if (
      spin.current &&
      playing &&
      [
        "plant",
        "animal",
        "atom",
        "water",
        "photosynthesis",
        "refraction",
      ].includes(spread.lesson.scene)
    )
      spin.current.rotation.y += dt * 0.22;
    if (previous !== opening.current) invalidate();
  });
  const bounds =
    spread.lesson.model && loadedBounds?.id === spread.lesson.id
      ? loadedBounds.box
      : spread.lesson.model
        ? new THREE.Box3(
            new THREE.Vector3(-1.55, -1.55, -1.55),
            new THREE.Vector3(1.55, 1.55, 1.55),
          )
        : bookSceneBounds(spread.lesson.scene);
  const center = bounds.getCenter(new THREE.Vector3()),
    size = bounds.getSize(new THREE.Vector3());
  const scale = Math.min(3.65 / size.x, 3.1 / size.y, 3.5 / size.z);
  const reading = getBookReading(spread.lesson.scene, value);
  const down = (event: ThreeEvent<PointerEvent>) => {
    if (!open || turn) return;
    event.stopPropagation();
    drag.current = { x: event.clientX, id: event.pointerId };
    (
      event.target as unknown as { setPointerCapture: (id: number) => void }
    ).setPointerCapture(event.pointerId);
    gl.domElement.style.cursor = "grabbing";
  };
  const move = (event: ThreeEvent<PointerEvent>) => {
    if (!drag.current || !spin.current) return;
    event.stopPropagation();
    spin.current.rotation.y += (event.clientX - drag.current.x) * 0.012;
    drag.current.x = event.clientX;
    invalidate();
  };
  const up = (event: ThreeEvent<PointerEvent>) => {
    if (!drag.current) return;
    event.stopPropagation();
    (
      event.target as unknown as { releasePointerCapture: (id: number) => void }
    ).releasePointerCapture(drag.current.id);
    drag.current = null;
    gl.domElement.style.cursor = "grab";
  };
  useEffect(
    () => () => {
      gl.domElement.style.cursor = "default";
    },
    [gl],
  );
  return (
    <group>
      <mesh position={[W / 2 + 0.035, -0.21, 0]} receiveShadow castShadow>
        <boxGeometry args={[W + 0.21, 0.18, D + 0.23]} />
        <meshStandardMaterial color={book.color} roughness={0.85} />
      </mesh>
      <mesh position={[W / 2, -0.06, 0]} receiveShadow castShadow>
        <boxGeometry args={[W, 0.22, D]} />
        <meshStandardMaterial color="#e5d8bb" roughness={0.98} />
      </mesh>
      {[1, 2, 3, 4, 5].map((i) => (
        <mesh key={i} position={[W / 2, -0.13 + i * 0.034, 0.01]}>
          <boxGeometry args={[W + 0.006 * (i % 2), 0.005, D + 0.009]} />
          <meshStandardMaterial color="#c8b996" roughness={1} />
        </mesh>
      ))}
      <mesh
        position={[W / 2, 0.062, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[W, D]} />
        <meshStandardMaterial color="#fff8e9" roughness={0.95} />
      </mesh>
      <mesh position={[0, -0.08, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.13, 0.13, D + 0.12, 18]} />
        <meshStandardMaterial color={book.color} />
      </mesh>
      <group ref={left} rotation={[0, 0, open ? 0 : -Math.PI]}>
        <mesh position={[-W / 2 - 0.035, -0.19, 0]} castShadow receiveShadow>
          <boxGeometry args={[W + 0.21, 0.18, D + 0.23]} />
          <meshStandardMaterial color={book.color} roughness={0.85} />
        </mesh>
        <Cover book={book} spread={spread} />
        <mesh position={[-W / 2, -0.04, 0]} castShadow>
          <boxGeometry args={[W, 0.2, D]} />
          <meshStandardMaterial color="#e6d9bd" roughness={0.98} />
        </mesh>
        {[1, 2, 3, 4, 5].map((i) => (
          <mesh key={i} position={[-W / 2, -0.12 + i * 0.034, 0.005]}>
            <boxGeometry args={[W, 0.005, D + 0.006]} />
            <meshStandardMaterial color="#c8b996" />
          </mesh>
        ))}
        <mesh
          position={[-W / 2, 0.067, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          receiveShadow
        >
          <planeGeometry args={[W, D]} />
          <meshStandardMaterial color="#fff8e9" roughness={0.95} />
        </mesh>
        {open && (
          <Html
            transform
            position={[-W / 2, 0.085, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            distanceFactor={2.8}
            zIndexRange={[25, 1]}
            style={{ width: 560, height: 790, backfaceVisibility: "hidden" }}
          >
            <BookPaper
              spread={spread}
              state={props.state}
              onUpdate={props.onUpdate}
              onTurn={props.onTurn}
            />
          </Html>
        )}
      </group>
      <mesh position={[0.025, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.16, D]} />
        <meshBasicMaterial color="#6d5c3c" transparent opacity={0.15} />
      </mesh>
      {open && (
        <>
          <Html
            transform
            position={[W / 2, 0.09, -2.72]}
            rotation={[-Math.PI / 2, 0, 0]}
            distanceFactor={2.8}
            zIndexRange={[24, 1]}
            style={{ width: 560, pointerEvents: "none" }}
          >
            <div className="popup-right-heading">
              <span>
                HÌNH {spread.lessonIndex + 1}.{spread.leaf + 1} / MÔ HÌNH TƯƠNG
                TÁC
              </span>
              <strong>{spread.lesson.title}</strong>
            </div>
          </Html>
          <Html
            transform
            position={[W / 2, 0.09, 2.49]}
            rotation={[-Math.PI / 2, 0, 0]}
            distanceFactor={2.8}
            zIndexRange={[24, 1]}
            style={{ width: 560, pointerEvents: "none" }}
          >
            <div className="popup-right-reading">
              <span>{reading.label}</span>
              <strong>{reading.value}</strong>
              <small>{String(spread.index * 2 + 2).padStart(2, "0")}</small>
            </div>
          </Html>
        </>
      )}
      {hasOpened && (
        <group position={[W / 2, 0.14, 0]} ref={model}>
          <group
            key={`${spread.lesson.id}:${props.modelRevision}`}
            ref={spin}
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerOver={() => {
              if (open) gl.domElement.style.cursor = "grab";
            }}
            onPointerOut={() => {
              if (!drag.current) gl.domElement.style.cursor = "default";
            }}
          >
            <group
              position={[
                -center.x * scale,
                0.08 - bounds.min.y * scale,
                -center.z * scale,
              ]}
              scale={scale}
            >
              <Suspense fallback={null}>
                <BookModelContent
                  embedded
                  lesson={spread.lesson}
                  value={value}
                  playing={playing && open && !turn}
                  selected={props.selected}
                  onSelect={props.onSelect}
                  view={0}
                  onEmbeddedBounds={acceptBounds}
                />
              </Suspense>
            </group>
          </group>
        </group>
      )}
      <CurledLeaf
        book={book}
        turn={turn}
        onMidTurn={props.onMidTurn}
        onTurnDone={props.onTurnDone}
      />
    </group>
  );
}
export default function PopupBookStage(props: PopupStageProps) {
  const [visible, setVisible] = useState(true),
    [settled, setSettled] = useState(false),
    [fontsReady, setFontsReady] = useState(false);
  useEffect(() => {
    if (!props.open) setSettled(false);
  }, [props.open]);
  useEffect(() => {
    let cancelled = false;
    document.fonts.ready.then(() => {
      if (!cancelled) setFontsReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);
  useEffect(() => {
    const update = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);
  if (!fontsReady) return null;
  return (
    <Canvas
      shadows
      dpr={[1, 1.5]}
      frameloop={
        visible && (props.playing || !!props.turn) ? "always" : "demand"
      }
      camera={{ position: [0, 12, 10], fov: 39, near: 0.1, far: 120 }}
      gl={{ antialias: true, powerPreference: "low-power" }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener(
          "webglcontextlost",
          (event) => {
            event.preventDefault();
            props.onGraphicsFailure();
          },
          { once: true },
        );
      }}
    >
      <color attach="background" args={["#e7dfd0"]} />
      <ambientLight intensity={1.65} />
      <directionalLight
        position={[-4, 12, 7]}
        intensity={2.5}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-bias={-0.0005}
      />
      <directionalLight position={[6, 5, -6]} intensity={1.1} />
      <mesh
        position={[0, -0.45, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[130, 130]} />
        <meshStandardMaterial color="#e8dfce" roughness={0.95} />
      </mesh>
      {[-8, -4, 0, 4, 8].map((x) => (
        <mesh key={x} position={[x, -0.447, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.012, 60]} />
          <meshStandardMaterial color="#cfc2aa" transparent opacity={0.3} />
        </mesh>
      ))}
      <PhysicalBook {...props} onOpenSettled={() => setSettled(true)} />
      <BookCamera
        view={
          !props.open
            ? "cover"
            : !settled || props.turn
              ? "whole"
              : props.cameraView
        }
      />
      <FirstDraw onReady={props.onReady} />
    </Canvas>
  );
}
