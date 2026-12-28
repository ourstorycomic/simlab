"use client";
import {
  WorkspaceGuide,
  GuideButton,
} from "@/components/workspace/GuideProvider";
import { guides } from "@/lib/guideCatalog";

import React, {
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import PhoneBottleController from "@/components/lab3d/PhoneBottleController";
import { useSearchParams } from "next/navigation";
import { useDeviceSensors } from "@/hooks/useDeviceSensors";
import { deviceSensors } from "@/lib/deviceSensors";
import {
  localRemoteTransport,
  remoteSyncService,
  type RemoteActionPayload,
} from "@/lib/remoteSyncService";
import { assistedPhonePourPose, PHONE_SIGNAL_TIMEOUT, type PhoneMotion } from "@/lib/phoneControl";
import { phoneControllerPacket, phoneHttpDue, phoneNetworkReady, PHONE_SEND_INTERVAL, PHONE_UI_INTERVAL } from "@/lib/phoneController";
import {
  Smartphone,
  RotateCcw,
  ArrowRight,
  X,
  Settings2,
} from "lucide-react";
import "../home-fonts.css";
import "./remote.css";

const CHEMICALS = [
  { id: "cuso4", name: "Đồng(II) sunfat", formula: "CuSO4", color: "#1686b5" },
  { id: "hcl", name: "Axit clohiđric", formula: "HCl", color: "#e0f2fe" },
  { id: "naoh", name: "Natri hiđroxit", formula: "NaOH", color: "#e0f2fe" },
  {
    id: "phenolphthalein",
    name: "Phenolphthalein",
    formula: "C20H14O4",
    color: "#e0f2fe",
  },
  { id: "feso4", name: "Sắt(II) sunfat", formula: "FeSO4", color: "#86b99a" },
  { id: "h2o", name: "Nước cất", formula: "H2O", color: "#e0f2fe" },
];
const sessionId = () =>
  globalThis.crypto?.randomUUID?.() ?? `phone-${Date.now()}-${Math.random()}`;

function RemoteController() {
  const params = useSearchParams(),
    initialRoom = params.get("room") || "";
  const httpOnly = params.get("transport") === "http";
  const [pin, setPin] = useState(initialRoom),
    [room, setRoom] = useState("");
  const [connecting, setConnecting] = useState(false),
    [error, setError] = useState("");
  const [mode, setMode] = useState<"setup" | "sensor" | "touch">("setup");
  const [trackingMode, setTrackingMode] = useState<
    NonNullable<PhoneMotion["trackingMode"]>
  >("camera");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [activating, setActivating] = useState(false);
  const [trackingEpoch, setTrackingEpoch] = useState(() => sessionId());
  const [armed, setArmed] = useState(false),
    [touch, setTouch] = useState({ x: 0, y: 0 });
  const [manualRoll, setManualRoll] = useState(0),
    [, setClock] = useState(Date.now());
  const network = useRef({ latency: null as number | null, at: 0 });
  const lastHttp = useRef(-Infinity);
  const httpBusy = useRef(false);
  const [feedback, setFeedback] = useState({
    cameraTracked: false,
    materialPhase: "liquid" as "solid"|"liquid"|"gas",
    bottleFill: 0,
    beakerFill: 0,
    chemicalName: "Đang chờ bàn thực hành",
    chemicalFormula: "",
    liquidColor: "#1686b5",
    controlHint: "",
    inputMode: "phone",
    pourStage: "calibrate",
    at: 0,
  });
  const sensors = useDeviceSensors(PHONE_UI_INTERVAL);
  const sender = useRef<ReturnType<
    typeof remoteSyncService.connectFromPhone
  > | null>(null);
  const stream = useRef<EventSource | null>(null),
    session = useRef(""),
    sequence = useRef(0);
  const joining = useRef(false),
    connectedAt=useRef(0),
    attempted = useRef(false),
    lastAction = useRef(0);
  // `clock` schedules stale-signal checks. Its previous tick must not be used as
  // "now": a new sensor sample can be newer than that tick and falsely disarm the phone.
  const now = Date.now();
  const networkLatency = network.current.latency;
  const networkReady = phoneNetworkReady(networkLatency, network.current.at, now);
  const feedbackFresh = now - feedback.at < 1500;
  const controls = useRef({ mode, trackingMode, trackingEpoch, touch, manualRoll, armed });
  controls.current = { mode, trackingMode, trackingEpoch, touch, manualRoll, armed };
  const preview = phoneControllerPacket({ ...controls.current, sensor: sensors, networkReady, now });
  const ready = preview.calibrated;
  const { roll, pitch } = preview;
  const bottleAngle = armed ? -assistedPhonePourPose({position:[0,0,0],tilt:-roll*Math.PI/180,pitch:pitch*Math.PI/180},[1,0,0],false).tilt*180/Math.PI : 0;

  const receive = useCallback((action: RemoteActionPayload) => {
    if (action.origin !== "laptop" || action.timestamp <= lastAction.current)
      return;
    lastAction.current = action.timestamp;
    if (action.type === "state") {
      setFeedback({
        cameraTracked: action.cameraTracked === true,
        materialPhase: action.materialPhase||"liquid",
        bottleFill: action.bottleFill ?? 0,
        beakerFill: action.beakerFill ?? 0,
        chemicalName: action.chemicalName || "Lọ rỗng",
        chemicalFormula: action.chemicalFormula || "",
        liquidColor: action.liquidColor || "#1686b5",
        controlHint: action.controlHint || "",
        inputMode: action.inputMode || "phone",
        pourStage: action.pourStage || "calibrate",
        at: Date.now(),
      });
    } else if(action.type === "set_tracking_mode" && action.trackingMode!==controls.current.trackingMode && (action.trackingMode === "camera" || action.trackingMode === "hand" || action.trackingMode === "touch")) {
      const epoch=sessionId();
      controls.current={...controls.current,armed:false,trackingMode:action.trackingMode,trackingEpoch:epoch,...(action.trackingMode==="camera"?{mode:"touch",manualRoll:0}:{})};
      if(action.trackingMode==="camera"){setMode("touch");setManualRoll(0);}
      setArmed(false);setTrackingMode(action.trackingMode);setTrackingEpoch(epoch);
    } else if (action.type === "clean" || action.type === "select_chemical")
      setArmed(false);
  }, []);

  const connect = useCallback(
    async (value: string) => {
      if (joining.current) return;
      if (!/^\d{6}$/.test(value)) {
        setError("Nhập đủ 6 chữ số trên máy tính.");
        return;
      }
      joining.current = true;
      setConnecting(true);
      setError("");
      const nextSession = sessionId();
      const connection=new AbortController();
      const connectionTimeout=setTimeout(()=>connection.abort(),8000);
      try {
        const realtime=!httpOnly&&!localRemoteTransport();
        sender.current?.disconnect();sender.current=null;stream.current?.close();
        if(!realtime){
        const response = await fetch("/api/remote/room", {
          signal:connection.signal,
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "join",
            roomId: value,
            sessionId: nextSession,
            deviceName: /iPhone|iPad/i.test(navigator.userAgent)
              ? "iPhone / iPad"
              : /Android/i.test(navigator.userAgent)
                ? "Android"
                : "Bộ điều khiển trình duyệt",
          }),
        });
        if (!response.ok)
          throw new Error(response.status===404
            ? "Mã này không còn hiệu lực. Trên máy tính, mở Điện thoại → Ghép điện thoại rồi quét QR đang hiển thị."
            : "Máy chủ chưa thể ghép nối. Thử kết nối lại; đây không phải lỗi mã PIN.");
        }
        session.current = nextSession;
        sequence.current = 0;
        network.current = { latency: null, at: 0 };
        lastHttp.current = -Infinity;
        // Laptop and phone clocks can differ; deduplicate within the laptop's timeline.
        lastAction.current = 0;
        if (realtime){
          sender.current = remoteSyncService.connectFromPhone(
            value,
            /iPhone/i.test(navigator.userAgent) ? "iPhone" : "Điện thoại",
            nextSession,
            { onLaptopAction: receive,onMotionAck:latency=>{network.current={latency,at:Date.now()};setError("");},onError:error=>{network.current={latency:Infinity,at:Date.now()};setArmed(false);setError(error.message);} },
          );
          await sender.current.ready;
        }
        if (!httpOnly&&!realtime) {
          const sse = new EventSource(`/api/remote/stream?roomId=${value}`);
          sse.onmessage = (event) => {
            try {
              const state = JSON.parse(event.data);
              for (const action of state.actions || []) receive(action);
            } catch {
              /* malformed packet */
            }
          };
          stream.current = sse;
        }
        setRoom(value);
        connectedAt.current=Date.now();
        setArmed(false);
      } catch (e) {
        sender.current?.disconnect();sender.current=null;
        setRoom("");setArmed(false);
        setError(
          connection.signal.aborted ? "Máy tính chưa phản hồi. Giữ lab đang mở, kiểm tra kết nối Wi-Fi rồi bấm Kết nối lại." : e instanceof Error ? e.message : "Chưa kết nối được với máy tính.",
        );
      } finally {
        clearTimeout(connectionTimeout);
        joining.current = false;
        setConnecting(false);
      }
    },
    [receive, httpOnly],
  );

  useEffect(() => {
    if (initialRoom && !attempted.current) {
      attempted.current = true;
      void connect(initialRoom);
    }
  }, [initialRoom, connect]);
  useEffect(() => {
    const timer = setInterval(() => setClock(Date.now()), 100);
    return () => clearInterval(timer);
  }, []);

  const sendSnapshot = useCallback(
    (stop = false, forceHttp = false) => {
      if (!room) return;
      const now = Date.now();
      const live = phoneControllerPacket({ ...controls.current, sensor: deviceSensors.getData(),
        networkReady: phoneNetworkReady(network.current.latency, network.current.at, now), now });
      const packet = {
        ...live,
        pourArmed: !stop && !document.hidden && live.pourArmed,
        calibrated: !document.hidden && live.calibrated,
        sessionId: session.current,
        sequence: ++sequence.current,
        sentAt: Date.now(),
      };
      sender.current?.sendMotion(packet);
      if (!sender.current&&(forceHttp || stop || phoneHttpDue(now, lastHttp.current, false)) && (!httpBusy.current || stop)) {
        lastHttp.current = now;
        if (!stop) httpBusy.current = true;
        const started = performance.now();
        const controller = new AbortController();
        const budget = !stop
          ? setTimeout(() => controller.abort(), PHONE_SIGNAL_TIMEOUT)
          : null;
        void fetch("/api/remote/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ roomId: room, sensorData: packet }),
          keepalive: stop,
          signal: controller.signal,
        })
          .then(async (response) => {
            const data = await response.json();
            const elapsed = performance.now() - started;
            if (!response.ok || elapsed > PHONE_SIGNAL_TIMEOUT) {
              network.current = { latency: Infinity, at: Date.now() };
              return;
            }
            network.current = { latency: elapsed, at: Date.now() };
            for (const action of data.actions || []) receive(action);
          })
          .catch(() => {
            network.current = { latency: Infinity, at: Date.now() };
          })
          .finally(() => {
            if (budget) clearTimeout(budget);
            if (!stop) httpBusy.current = false;
          });
      }
    },
    [room, receive],
  );
  useEffect(() => {
    if (!room) return;
    const timer = setInterval(() => sendSnapshot(), PHONE_SEND_INTERVAL);
    const stop = () => {
      setArmed(false);
      sendSnapshot(true);
    };
    const hidden = () => {
      if (document.hidden) stop();
    };
    window.addEventListener("blur", stop);
    window.addEventListener("pagehide", stop);
    window.addEventListener("orientationchange", stop);
    document.addEventListener("visibilitychange", hidden);
    return () => {
      clearInterval(timer);
      sendSnapshot(true);
      window.removeEventListener("blur", stop);
      window.removeEventListener("pagehide", stop);
      window.removeEventListener("orientationchange", stop);
      document.removeEventListener("visibilitychange", hidden);
    };
  }, [room, sendSnapshot]);
  // The release packet must bypass periodic throttling.
  useEffect(() => {
    sendSnapshot(!armed, true);
  }, [armed, sendSnapshot]);
  useEffect(() => {
    if (!ready || !feedbackFresh || settingsOpen) {controls.current.armed=false;setArmed(false);}
  }, [ready, feedbackFresh, settingsOpen, trackingMode, feedback.cameraTracked]);
  useEffect(
    () => () => {
      sender.current?.disconnect();
      stream.current?.close();
      deviceSensors.stopListening();
    },
    [],
  );

  const action = (payload: Omit<RemoteActionPayload, "timestamp">) => {
    setArmed(false);
    const next = {
      ...payload,
      origin: "phone" as const,
      id: sessionId(),
      timestamp: Date.now(),
    };
    sender.current?.sendAction(next);
    if(sender.current)return;
    void fetch("/api/remote/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ roomId: room, action: next }),
    });
  };
  const activate = async (positionMode: NonNullable<PhoneMotion["trackingMode"]> = "camera") => {
    if (activating) return;
    setActivating(true);
    setArmed(false);
    setError("");
    try {
      if (await sensors.requestPermission()) {
        sensors.calibrateZero();
        setTrackingMode(positionMode);
        setTrackingEpoch(sessionId());
        setMode("sensor");
        setSettingsOpen(false);
        action({ type: positionMode === "hand" || positionMode === "camera" ? "start_hand_tracking" : "take_control" });
      } else setError(deviceSensors.getData().permissionError);
    } finally { setActivating(false); }
  };
  const startCamera = () => {
    setArmed(false);setMode("touch");setTrackingMode("camera");
    setTrackingEpoch(sessionId());setManualRoll(0);setError("");setSettingsOpen(false);
    action({type:"start_hand_tracking"});
  };
  const startTouch = () => {
    setArmed(false); setMode("touch"); setTrackingMode("touch");
    setManualRoll(0); setError(""); setSettingsOpen(false);
    action({ type: "take_control" });
  };
  const positionTracked = trackingMode !== "hand" && trackingMode !== "camera" || feedback.cameraTracked;
  const canHold = ready && feedbackFresh && feedback.inputMode !== "desktop" && positionTracked && !settingsOpen;
  const holdBottle = (held: boolean) => {
    if (held) {
      if (!canHold || controls.current.armed) return;
      // Each new grip captures the comfortable holding position as upright.
      // Never recenter during a pour or reuse a stale sensor sample.
      if (mode === "sensor" && !sensors.calibrateZero()) return;
      const epoch = sessionId();
      controls.current.trackingEpoch = epoch;
      setTrackingEpoch(epoch);
    }
    controls.current.armed = held;
    setArmed(held);
    sendSnapshot(!held, true);
  };
  const controllerStatus = !networkReady ? "Đang chờ đường truyền ổn định…"
    : !feedbackFresh ? "Đang chờ bàn thực hành…"
    : feedback.inputMode === "desktop" ? "Máy tính đang dùng chuột · bấm Nhận điều khiển"
    : !ready ? "Chưa nhận góc nghiêng · bật cảm biến trong Cài đặt"
    : !positionTracked ? trackingMode === "hand" ? "Đưa tay cầm điện thoại vào webcam máy tính" : "Hướng dấu nhận diện về webcam máy tính"
    : !armed ? trackingMode === "hand" ? "Bấm Cầm bình, đưa bình tới cốc rồi nghiêng điện thoại"
      : trackingMode === "camera" ? "Hướng dấu về webcam, bấm Cầm bình rồi di chuyển điện thoại"
      : "Giữ và kéo hình bình lên trên cốc để rót"
    : feedback.controlHint;

  return (
    <main className="remote-page" data-controller-active={Boolean(room && mode !== "setup")}>
      <WorkspaceGuide
        guide={
          !room
            ? guides.remoteConnect
            : mode === "setup"
              ? guides.remoteSetup
              : guides.remoteControl
        }
      />
      <header className="remote-header">
        <a href="/">
          simlab<span>.</span>
        </a>
        <span>
          <Smartphone size={15} /> Điều khiển điện thoại
        </span>
        <GuideButton />
        {room && (
          <button
            onClick={() => {
              sendSnapshot(true);
              setRoom("");
              setMode("setup");
              sender.current?.disconnect();
              stream.current?.close();
            }}
            aria-label="Ngắt kết nối"
          >
            <X size={18} />
          </button>
        )}
      </header>
      {!room ? (
        <section className="remote-connect">
          <p className="remote-eyebrow">KẾT NỐI VỚI BÀN THỰC HÀNH</p>
          <h1>
            Điện thoại của bạn.
            <br />
            Một tay cầm cho phòng lab.
          </h1>
          <p>
            Trên máy tính, chọn <b>Điện thoại → Ghép điện thoại</b>. Nhập mã 6
            số hoặc quét QR để bắt đầu.
          </p>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void connect(pin);
            }}
          >
            <label htmlFor="room-pin">Mã ghép nối</label>
            <input
              id="room-pin"
              inputMode="numeric"
              autoComplete="off"
              maxLength={6}
              value={pin}
              placeholder="000000"
              onChange={(event) =>
                setPin(event.target.value.replace(/\D/g, ""))
              }
            />
            <button
              className="remote-primary"
              disabled={connecting || pin.length !== 6}
            >
              {connecting ? (
                "Đang kết nối…"
              ) : (
                <>
                  Ghép điện thoại <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>
          <ol>
            <li>Giữ điện thoại ở tư thế thoải mái.</li>
            <li>Cân bằng 0° để xác định tư thế ban đầu.</li>
            <li>Thử nghiêng trái/phải trước khi cho phép rót.</li>
          </ol>
        </section>
      ) : (
        <div className="phone-workspace" data-tracking-mode={trackingMode}>
          <div className="phone-toolbar remote-connection">
            <span className={networkReady && feedbackFresh ? "phone-online" : "phone-waiting"} />
            <span>{networkReady && feedbackFresh ? "Đã kết nối" : networkReady ? "Đã ghép · chờ trạng thái bàn" : "Chưa nhận phản hồi máy tính"}</span>
            <small>{room}</small>
            {mode !== "setup" && <button aria-label="Cài đặt điều khiển" aria-expanded={settingsOpen} onClick={() => { setArmed(false); setSettingsOpen(value => !value); }}><Settings2 size={19}/></button>}
          </div>
          {!feedbackFresh&&now-connectedAt.current>5000&&<div className="phone-reconnect-notice" role="status"><span>Chưa nhận được chất và trạng thái từ bàn. Giữ trang lab trên máy tính đang mở; bấm kết nối lại hoặc quét mã mới nếu đã đổi mã.</span><button disabled={connecting} onClick={()=>void connect(room)}>{connecting?"Đang kết nối lại…":"Kết nối lại"}</button></div>}
          {mode === "setup" ? (
            <section className="phone-start remote-setup">
              <svg viewBox="0 0 160 180" aria-hidden="true"><path d="M65 18h30v26c0 8 25 15 25 34v74q0 13-13 13H53q-13 0-13-13V78c0-19 25-26 25-34Z" fill="#e4eee8" stroke="#719582" strokeWidth="2"/><path d="M42 100h76v52q0 11-11 11H53q-11 0-11-11Z" fill={feedback.liquidColor} opacity=".65"/><rect x="51" y="106" width="58" height="32" rx="2" fill="white"/><text x="80" y="127" textAnchor="middle" fontSize="12" fill="#244c3d">{feedback.chemicalFormula || "SIMLAB"}</text></svg>
              <h1>Cầm điện thoại.<br/>Di chuyển bình.</h1>
              <p>Hướng màn hình điện thoại có dấu nhận diện về webcam.<br/>Di chuyển điện thoại để dịch bình, nghiêng sang bên để rót.</p>
              <button className="remote-primary" disabled={activating} onClick={startCamera}>Theo điện thoại qua webcam<ArrowRight size={17}/></button>
              <button className="phone-text-button" disabled={activating} onClick={()=>void activate("touch")}>Không dùng webcam · cảm biến + kéo bình</button>
              <button className="phone-text-button" onClick={startTouch}>Chỉ dùng chạm</button>
            </section>
          ) : (
            <>
              {feedbackFresh && feedback.inputMode === "desktop" && <button className="phone-reclaim" onClick={() => action({ type: "take_control" })}>Nhận điều khiển từ máy tính</button>}
              <div className="phone-position-choice" role="group" aria-label="Cách di chuyển bình">
                <button aria-pressed={trackingMode==="camera"} disabled={activating} onClick={()=>{if(trackingMode!=="camera")startCamera();}}>Theo điện thoại</button>
                <button aria-pressed={trackingMode==="touch"} disabled={activating} onClick={()=>{if(mode==="touch")startTouch();else void activate("touch");}}>Kéo trên màn hình</button>
              </div>
              <PhoneBottleController
                trackingMode={trackingMode} sensorMode={mode === "sensor"}
                roll={bottleAngle} armed={armed} canHold={canHold}
                formula={feedback.chemicalFormula} name={feedback.chemicalName}
                materialPhase={feedback.materialPhase} color={feedback.liquidColor} fill={feedback.bottleFill} receiverFill={feedback.beakerFill}
                pouring={armed && feedback.pourStage === "pouring"} status={controllerStatus}
                touch={touch} onHold={holdBottle} onMove={setTouch} onRoll={setManualRoll}
              />
              <div className="phone-bottom-actions">
                {trackingMode==="touch"&&<button disabled={!canHold} onClick={()=>{setTouch({x:.67,y:.6});if(!armed)holdBottle(true);}}>Đưa tới vị trí rót</button>}
                <button onClick={() => { holdBottle(false); sensors.calibrateZero(); setTrackingEpoch(sessionId()); setManualRoll(0); }}><RotateCcw size={16}/>Cân bằng 0°</button>
                {mode === "sensor" && !ready && <button onClick={startTouch}>Dùng chạm</button>}
                {(trackingMode === "hand" || trackingMode === "camera") && !feedback.cameraTracked && <button onClick={() => action({ type: "start_hand_tracking" })}>Bật webcam máy tính</button>}
              </div>
              {settingsOpen && <section className="phone-settings" aria-label="Cài đặt điều khiển">
                <header><h2>Điều khiển bình</h2><button aria-label="Đóng cài đặt" onClick={() => setSettingsOpen(false)}><X size={20}/></button></header>
                <div className="phone-settings-modes">
                  <button aria-pressed={trackingMode === "camera"} onClick={startCamera}>Theo điện thoại qua webcam<small>Hướng dấu trên màn hình về camera</small></button>
                  <button disabled={activating} aria-pressed={trackingMode === "touch" && mode === "sensor"} onClick={() => void activate("touch")}>Cảm biến + kéo vị trí<small>Không cần đưa điện thoại vào webcam</small></button>
                  <button aria-pressed={trackingMode === "touch" && mode === "touch"} onClick={startTouch}>Chỉ dùng chạm</button>
                </div>
                <details><summary>Tùy chọn nâng cao</summary>
                  {trackingMode === "camera" && <button disabled={activating} onClick={() => void activate("camera")}>Bật thêm cảm biến góc cho dấu nhận diện</button>}
                  <button disabled={activating} onClick={() => void activate("inertial")}>Ước lượng gia tốc (có thể trôi)</button>
                  <p>Để lộ cổ tay và khớp ngón trước webcam. Giữ hình bình để cầm, nâng hoặc dịch tay để di chuyển. Mất dấu tay hay mất kết nối sẽ dừng rót. Cảm biến điện thoại cần HTTPS.</p>
                </details>
                <details className="remote-chemicals"><summary>Hóa chất & bàn thực hành</summary><div>
                  {CHEMICALS.map(chemical => <button key={chemical.id} onClick={() => { action({ type: "select_chemical", chemicalId: chemical.id, chemicalName: chemical.name, chemicalFormula: chemical.formula, liquidColor: chemical.color }); setSettingsOpen(false); }}>{chemical.formula}<small>{chemical.name}</small></button>)}
                </div><button onClick={() => { action({ type: "clean" }); setSettingsOpen(false); }}>Làm sạch bàn</button></details>
              </section>}
            </>
          )}
        </div>
      )}
      {error && (
        <p className="remote-error" role="alert">
          {error}
        </p>
      )}
      {!room && <footer className="remote-footer">SimLab · Bộ điều khiển thực hành</footer>}
    </main>
  );
}
export default function RemotePage() {
  return (
    <Suspense
      fallback={<main className="remote-page">Đang mở bộ điều khiển…</main>}
    >
      <RemoteController />
    </Suspense>
  );
}
