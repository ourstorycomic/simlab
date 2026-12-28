"use client";

import React, { useState, useEffect, useRef } from "react";
import QRCode from "qrcode";
import Image from "next/image";
import "./DeviceMotionControlBar.css";
import { deviceSensors } from "@/lib/deviceSensors";
import { playLabSound } from "./ChemistryRealisticModels";
import { localRemoteTransport,remoteSyncService } from "@/lib/remoteSyncService";
import { phoneControllerUrl, pairingUrlMatchesRoom } from "@/lib/remotePairingUrl";
import {
  Smartphone,
  CheckCircle2,
  Copy,
  Check,
  Zap,
  Wifi,
  X,
  RefreshCw,
} from "lucide-react";

interface RemotePairingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConnectionChange?: (deviceName: string|null) => void;
}
async function pairingRequest(url: string, init: RequestInit = {}) {
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),6000);
  try { return await fetch(url,{...init,signal:controller.signal,cache:"no-store"}); }
  finally { clearTimeout(timer); }
}

export default function RemotePairingModal({
  isOpen,
  onClose,
  onConnectionChange,
}: RemotePairingModalProps) {
  const [roomId, setRoomId] = useState<string | null>(null);
  const [lanUrl, setLanUrl] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [connectedDevice, setConnectedDevice] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [copyHint, setCopyHint] = useState("");
  const [pairingError,setPairingError] = useState("");
  const [pairingNotice,setPairingNotice] = useState("");
  const [qrImage,setQrImage] = useState("");
  const linkInput = useRef<HTMLInputElement>(null);

  const eventSourceRef = useRef<EventSource | null>(null);
  const phoneConnectedNotifiedRef = useRef<boolean>(false);
  const autoCloseTimerRef = useRef<NodeJS.Timeout | null>(null);
  const phoneSessionRef = useRef<string | null>(null);
  const actionIds = useRef(new Set<string>());
  const currentRoom = useRef(roomId);
  currentRoom.current = roomId;
  const createRoomRef = useRef<() => Promise<void>>(async () => {});
  const preparedAttempted = useRef(false);
  const creatingRoom = useRef(false);
  const dialog = useRef<HTMLDivElement>(null);
  const closeCallback=useRef(onClose);
  closeCallback.current=onClose;
  useEffect(()=>{
    if(!isOpen)return;
    const previous=document.activeElement as HTMLElement|null;
    dialog.current?.focus();
    const key=(event:KeyboardEvent)=>{
      if(event.key==="Escape"){event.preventDefault();closeCallback.current();}
      if(event.key==="Tab"){
        const targets=Array.from(dialog.current?.querySelectorAll<HTMLElement>('button:not([disabled]),input:not([disabled]),a[href],select:not([disabled])')||[]).filter(element=>element.getClientRects().length);
        const first=targets[0],last=targets[targets.length-1];
        if(event.shiftKey&&(document.activeElement===first||document.activeElement===dialog.current)){event.preventDefault();last?.focus();}
        else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}
      }
    };
    document.addEventListener("keydown",key);
    return()=>{document.removeEventListener("keydown",key);if(previous?.isConnected)previous.focus();};
  },[isOpen]);

  useEffect(() => {
    return () => {
      if (autoCloseTimerRef.current) clearTimeout(autoCloseTimerRef.current);
      eventSourceRef.current?.close();
      remoteSyncService.disconnectLaptop();
      deviceSensors.resetRemoteSession();
    };
  }, []);

  // Revalidate before showing a QR, including a tab left open over a server restart.
  useEffect(() => {
    if(!isOpen)return;
    let cancelled=false, checking=false;
    const check = async (foreground=false) => {
      if(checking)return;checking=true;
      const id=currentRoom.current;
      if(!id){await createRoomRef.current();checking=false;return;}
      // Public hosting confirms the live laptop over Realtime, not per-instance RAM.
      if(!localRemoteTransport()){checking=false;return;}
      if(foreground)setLoading(true);
      try {
        const response=await pairingRequest(`/api/remote/room?roomId=${id}`);
        if(cancelled||currentRoom.current!==id)return;
        if(response.status===404){
          setPairingNotice("Mã cũ không còn hiệu lực. Đã tạo mã ghép mới bên dưới.");
          await createRoomRef.current();
        }else if(!response.ok)throw new Error("Chưa kiểm tra được mã ghép. Thử lại khi máy chủ sẵn sàng.");
        else {
          const data=await response.json();
          if(cancelled||currentRoom.current!==id)return;
          if(data.room?.roomId!==id)throw new Error("Mã ghép trả về không khớp.");
          setLanUrl(data.phoneTestUrl||phoneControllerUrl(window.location.origin,data.lanIp,id));
          setPairingError("");
        }
      }catch{
        if(!cancelled)setPairingError("Chưa kết nối được máy chủ để kiểm tra mã. Giữ trang này mở; mã QR sẽ hiện lại khi kết nối ổn định.");
      }finally{checking=false;if(!cancelled)setLoading(false);}
    };
    void check(true);
    const timer=setInterval(()=>void check(),10000);
    return()=>{cancelled=true;clearInterval(timer);};
  }, [isOpen]);

  const handlePhoneConnected = (name: string) => {
    setConnectedDevice(name);
    if (!phoneConnectedNotifiedRef.current) {
      deviceSensors.resetRemoteSession();
      phoneConnectedNotifiedRef.current = true;
      window.dispatchEvent(new CustomEvent("lab-input-mode", { detail: { mode: "phone" } }));
      playLabSound("pick");
      if (onConnectionChange) {
        onConnectionChange(name);
      }
      // Tự động đóng modal sau 750ms để người dùng thấy xác nhận rồi quay về màn hình lab
      if (autoCloseTimerRef.current) clearTimeout(autoCloseTimerRef.current);
      autoCloseTimerRef.current = setTimeout(() => {
        onClose();
      }, 750);
    }
  };

  async function createRoom() {
    if (creatingRoom.current) return;
    creatingRoom.current = true;
    setLoading(true);
    setPairingError("");
    setConnectedDevice(null);
    onConnectionChange?.(null);
    if(autoCloseTimerRef.current)clearTimeout(autoCloseTimerRef.current);
    phoneConnectedNotifiedRef.current = false;

    try {
      let prepared: { roomId: string; url: string } | null = null;
      if (!preparedAttempted.current) {
        preparedAttempted.current = true;
        try {
          const setup = await (
            await pairingRequest("/api/remote/room")
          ).json();
          prepared = setup.phoneTest || null;
        } catch {
          /* Ordinary Wi-Fi pairing remains available without a prepared HTTPS session. */
        }
      }
      if (prepared) {
        const res = await pairingRequest(`/api/remote/room?roomId=${prepared.roomId}`, {
          cache: "no-store",
        });
        if (res.ok) {
          phoneSessionRef.current = null;
          actionIds.current.clear();
          deviceSensors.resetRemoteSession();
          currentRoom.current=prepared.roomId;setRoomId(prepared.roomId);
          setLanUrl(prepared.url);
          await startListeningToPhone(prepared.roomId);
          return;
        }
      }
      const res = await pairingRequest("/api/remote/room", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "create" }),
      });
      const data = await res.json();
      if(!res.ok||!data.success||!data.room)throw new Error("Không tạo được mã ghép. Kiểm tra máy chủ rồi bấm Đổi mã để thử lại.");

      if (data.success && data.room) {
        const id = data.room.roomId;
        phoneSessionRef.current = null;
        actionIds.current.clear();
        deviceSensors.resetRemoteSession();
        currentRoom.current=id;setRoomId(id);

        setLanUrl(phoneControllerUrl(window.location.origin,data.lanIp,id));

        // Mở kết nối thời gian thực: Ưu tiên Supabase Realtime Broadcast + fallback SSE
        await startListeningToPhone(id);
      }
    } catch (e) {
      setPairingError(e instanceof Error&&e.name==="AbortError"?"Máy chủ phản hồi quá lâu. Kiểm tra kết nối rồi bấm Thử lại.":e instanceof TypeError?"Chưa kết nối được máy chủ. Kiểm tra mạng rồi bấm Thử lại.":e instanceof Error?e.message:"Không tạo được mã ghép. Hãy thử lại.");
    } finally {
      creatingRoom.current = false;
      setLoading(false);
    }
  }
  createRoomRef.current = createRoom;

  const handlePhoneAction = (action: any) => {
    if (action?.origin !== "phone") return;
    const key = action.id || `${action.type}:${action.timestamp}`;
    if (actionIds.current.has(key)) return;
    actionIds.current.add(key);
    if (actionIds.current.size > 100)
      actionIds.current.delete(actionIds.current.values().next().value!);
    if (action.type === "shake") deviceSensors.simulateShake();
    else if (action.type === "start_hand_tracking") {
      window.dispatchEvent(new CustomEvent("lab-input-mode", { detail: { mode: "phone" } }));
      window.dispatchEvent(new CustomEvent("open-phone-tracking-camera"));
    }
    else if (action.type === "take_control")
      window.dispatchEvent(new CustomEvent("lab-input-mode", { detail: { mode: "phone" } }));
    else if (action.type === "clean")
      window.dispatchEvent(new CustomEvent("clean-workbench"));
    else if (action.type === "select_chemical")
      window.dispatchEvent(
        new CustomEvent("remote-select-chemical", { detail: action }),
      );
  };

  const startListeningToPhone = async (id: string) => {
    // 1. Kênh chính: Supabase Realtime Broadcast (WebSockets < 20ms, chạy ngầm liên tục cả khi đóng popup)
    const connection=remoteSyncService.listenOnLaptop(id, {
      onPhoneConnected: (name,sessionId) => {
        if(phoneSessionRef.current!==sessionId){
          deviceSensors.resetRemoteSession();
          phoneConnectedNotifiedRef.current=false;
        }
        phoneSessionRef.current=sessionId;
        handlePhoneConnected(name);
      },
      onMotion: (motion) => {
        deviceSensors.updateRemoteData(motion);
      },
      onAction: handlePhoneAction,
      onError:error=>{if(currentRoom.current===id){deviceSensors.resetRemoteSession();setConnectedDevice(null);onConnectionChange?.(null);setPairingError(error.message);}},
      onPhoneLeft:()=>{deviceSensors.resetRemoteSession();setConnectedDevice(null);onConnectionChange?.(null);phoneConnectedNotifiedRef.current=false;},
    });

    // 2. Kênh phụ: SSE fallback
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }
    if(!localRemoteTransport()){await connection.ready;return;}

    try {
      const sse = new EventSource(`/api/remote/stream?roomId=${id}`);
      eventSourceRef.current = sse;

      sse.onmessage = (event) => {
        try {
          const room = JSON.parse(event.data);
          if(room.roomId!==currentRoom.current)return;
          if (
            room.phoneSessionId &&
            phoneSessionRef.current !== room.phoneSessionId
          ) {
            phoneSessionRef.current = room.phoneSessionId;
            deviceSensors.resetRemoteSession();
            phoneConnectedNotifiedRef.current=false;
          }
          if (room.phoneConnected && !phoneConnectedNotifiedRef.current) {
            const name = room.phoneDeviceName || "Điện thoại";
            handlePhoneConnected(name);
          }

          if (
            room.sensorData?.sequence !== undefined &&
            Date.now() - room.sensorData.lastUpdated < 650
          ) {
            deviceSensors.updateRemoteData(room.sensorData);
          }

          for (const action of room.actions || []) handlePhoneAction(action);
        } catch (e) {
          // ignore
        }
      };
    } catch (e) {
      // ignore
    }
  };

  const handleCopyLink = async () => {
    if (!lanUrl) return;
    try {
      if (!navigator.clipboard?.writeText)
        throw new Error("Clipboard unavailable on HTTP");
      await navigator.clipboard.writeText(lanUrl);
      setCopied(true);
      setCopyHint("");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      linkInput.current?.focus();
      linkInput.current?.select();
      setCopyHint(
        "Liên kết đã được chọn. Nhấn Ctrl+C hoặc giữ vào ô để sao chép.",
      );
    }
  };

  useEffect(() => {
    setQrImage("");
    if(!isOpen||!lanUrl||loading||pairingError||!pairingUrlMatchesRoom(lanUrl,roomId))return;
    let current=true;
    void QRCode.toDataURL(lanUrl, {
        width: 192,
        margin: 2,
        errorCorrectionLevel: "M",
      }).then(value=>{if(current)setQrImage(value);}).catch(()=>{if(current)setCopyHint("Không tạo được ảnh QR. Có thể nhập mã PIN trên điện thoại.");});
    return()=>{current=false;};
  }, [isOpen, lanUrl, loading, pairingError, roomId]);
  if (!isOpen) return null;

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[120] bg-slate-900/25 backdrop-blur-sm flex items-center justify-center p-4 select-none animate-in fade-in duration-150"
    >
      <div
        ref={dialog}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="pairing-dialog-title"
        className="pairing-card bg-white border border-slate-200 rounded-xl w-full p-5 max-h-[88vh] overflow-y-auto scrollbar-thin scrollbar-thumb-slate-700 shadow-xl text-slate-800 ring-1 ring-white/10 relative"
      >
        {/* Nút đóng */}
        <button
          onClick={onClose}
          aria-label="Đóng kết nối điện thoại"
          className="absolute top-4 right-4 w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 flex items-center justify-center transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Tiêu đề */}
        <div className="pairing-header flex items-center gap-3 pb-4 border-b border-slate-200">
          <div className="w-10 h-10 rounded-2xl bg-emerald-700 flex items-center justify-center text-white shadow-lg shadow-emerald-500/25">
            <Smartphone className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-800" id="pairing-dialog-title">
              Kết nối điện thoại
            </h2>
            <p className="text-xs text-slate-600">
              Mở bộ điều khiển trên điện thoại của bạn.
            </p>
          </div>
        </div>
        {pairingNotice&&<p className="pairing-copy-hint" role="status">{pairingNotice}</p>}
        {pairingError&&<div className="pairing-failure" role="alert"><strong>Chưa tạo được kết nối</strong><p>{pairingError}</p><button className="pairing-retry" onClick={createRoom}>Thử lại</button></div>}
        {!pairingError&&loading&&<div className="pairing-loading" role="status"><RefreshCw className="animate-spin" size={22}/><strong>Đang chuẩn bị mã ghép…</strong><p>Kiểm tra kết nối với bàn thực hành.</p></div>}
        {!pairingError&&!loading&&roomId&&pairingUrlMatchesRoom(lanUrl,roomId)&&<>


        {/* Trạng thái kết nối */}
        <div className="my-4">
          {connectedDevice ? (
            <div className="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-400 text-emerald-800 flex items-center gap-3.5 shadow-xl shadow-emerald-500/10 animate-in fade-in zoom-in-95 duration-200">
              <div className="w-10 h-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-lg shadow-emerald-500/30">
                <CheckCircle2 className="w-6 h-6 animate-pulse" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-emerald-800 flex items-center gap-2">
                  <span>Đã kết nối điện thoại</span>
                  <span className="text-xs text-emerald-800 font-mono font-medium truncate max-w-[140px]">
                    ({connectedDevice})
                  </span>
                </p>
                <p className="text-xs text-emerald-800 mt-0.5 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping shrink-0" />
                  <span>Đang tự động đóng mã QR để bạn làm thí nghiệm...</span>
                </p>
              </div>
            </div>
          ) : (
            <div className="pairing-status p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <Wifi className="w-4 h-4 text-emerald-700 animate-pulse" />
                <span>Đang chờ điện thoại kết nối vào phòng...</span>
              </div>
              <button
                onClick={createRoom}
                disabled={loading}
                className="text-[11px] text-slate-600 hover:text-slate-900 flex items-center gap-1 transition-colors"
                title="Tạo mã PIN mới"
              >
                <RefreshCw
                  className={`w-3 h-3 ${loading ? "animate-spin" : ""}`}
                />
                <span>Đổi mã</span>
              </button>
            </div>
          )}
        </div>

        {/* Nội dung kết nối: Mã PIN 6 Chữ Số & Mã QR */}
        <div className="pairing-grid grid gap-4 items-center bg-slate-50 p-4 rounded-2xl border border-slate-200 mb-4">
          {/* Cột 1: Mã PIN Lớn */}
          <div className="pairing-pin-column flex flex-col items-center justify-center text-center p-3">
            <span className="text-[11px] text-slate-600 font-semibold mb-1 uppercase tracking-wider">
              Mã PIN Ghép Nối
            </span>
            <div className="pairing-pin font-semibold font-mono text-emerald-700 bg-white px-3 py-2 rounded-xl border border-emerald-500/40 shadow-inner my-1">
              {!loading&&!pairingError&&roomId ? `${roomId.slice(0, 3)} ${roomId.slice(3)}` : "------"}
            </div>
            <p className="text-[10px] text-slate-500 mt-1">
              Nhập mã này trên điện thoại tại trang <strong>/remote</strong>
            </p>
          </div>

          {/* Cột 2: Quét Mã QR (Chuẩn trắng đen ISO độ tương phản cao, camera bắt nét tức thì) */}
          <div className="flex flex-col items-center justify-center text-center">
            <span className="text-[11px] text-slate-600 font-bold mb-2 uppercase tracking-wider">
              Hoặc Quét Mã QR
            </span>
            {qrImage&&!loading&&!pairingError ? (
              <div className="pairing-qr p-2 bg-white rounded-xl border border-slate-200">
                <Image
                  unoptimized src={qrImage} width={192} height={192}
                  alt="Mã QR kết nối điện thoại được tạo trên thiết bị"
                  className="w-36 h-36 sm:w-40 sm:h-40 object-contain rounded-md"
                />
              </div>
            ) : (
              <div className="w-36 h-36 bg-white rounded-2xl flex items-center justify-center text-slate-500 text-xs">
                {pairingError?"Chưa có QR hợp lệ":"Đang kiểm tra mã QR…"}
              </div>
            )}
            <span className="text-[10px] text-emerald-700 font-semibold mt-2">
              Mở bằng trình duyệt để dùng đủ quyền cảm biến
            </span>
          </div>
        </div>

        {/* Link kết nối trực tiếp & Copy */}
        <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-xl border border-slate-200 mb-5 text-xs">
          <input
            ref={linkInput}
            aria-label="Địa chỉ mở trên điện thoại"
            type="text"
            readOnly
            value={!loading&&!pairingError?lanUrl:""}
            className="flex-1 bg-transparent px-2 text-slate-600 font-mono text-[11px] outline-none truncate"
          />
          <button
            onClick={handleCopyLink}
            disabled={loading||!!pairingError||!pairingUrlMatchesRoom(lanUrl,roomId)}
            className="pairing-copy-button px-3 py-1.5 bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-700 hover:text-slate-900 rounded-lg font-bold text-[11px] transition-all flex items-center gap-1.5 shrink-0"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-700" />
                <span className="text-emerald-700">Đã chép</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Sao chép link</span>
              </>
            )}
          </button>
        </div>
        {copyHint && (
          <p className="pairing-copy-hint" role="status">
            {copyHint}
          </p>
        )}

        <details className="pairing-help pairing-step-help"><summary>Cách kết nối điện thoại</summary>
        <ol className="pairing-instructions">
          <li>
            <b>1</b>
            <span>
              <strong>
                {lanUrl.startsWith("https:")
                  ? "Giữ phòng lab này mở trên máy tính"
                  : "Máy tính và điện thoại cùng Wi‑Fi"}
              </strong>
              <small>
                {lanUrl.startsWith("https:")
                  ? "Dùng Chrome trên Android hoặc Safari trên iPhone."
                  : "Giữ phòng lab này mở trên máy tính."}
              </small>
            </span>
          </li>
          <li>
            <b>2</b>
            <span>
              <strong>Quét QR bằng Camera điện thoại</strong>
              <small>
                Mở liên kết bằng Safari trên iPhone hoặc Chrome trên Android.
              </small>
            </span>
          </li>
          <li>
            <b>3</b>
            <span>
              <strong>
                {lanUrl.startsWith("https:")
                  ? "Chọn Bắt đầu điều khiển"
                  : "Chọn Bắt đầu điều khiển"}
              </strong>
              <small>
                {lanUrl.startsWith("https:")
                  ? "Cho phép cảm biến. Màn hình hướng về bạn, để lộ tay/cổ tay trong webcam rồi bấm Cầm bình."
                  : "Cảm biến cần HTTPS. Mở bản web HTTPS trên điện thoại trước khi bắt đầu."}
              </small>
            </span>
          </li>
        </ol>
        </details>
        <details className="pairing-help">
          <summary>Điện thoại không mở được liên kết?</summary>
          <p>
            Không nhập 127.0.0.1 hoặc localhost trên điện thoại: đó là địa chỉ
            riêng của chính điện thoại. Dùng đúng địa chỉ trong ô phía trên,
            cùng Wi‑Fi với máy tính. Nếu vẫn không vào được, kiểm tra Wi‑Fi
            khách có chặn thiết bị hoặc Windows có chặn cổng của liên kết bên trên không.
          </p>
        </details>
        <p className="pairing-control-note">
          Màn hình điện thoại hướng về bạn, để lộ tay/cổ tay trong webcam rồi bấm Cầm bình.
          Dịch tay để di chuyển bình, nghiêng điện thoại để rót. Bấm Đặt bình xuống để dừng.
        </p>
        </>}
        {/* Nút đóng / hoàn tất */}
        <button
          onClick={onClose}
          aria-label="Đóng kết nối điện thoại"
          className="pairing-close w-full py-3 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-lg shadow-emerald-500/25 active:scale-95 transition-all flex items-center justify-center gap-2"
        >
          <span>
            {pairingError?"Đóng":connectedDevice
              ? "Bắt đầu làm thí nghiệm"
              : "Đóng cửa sổ (Chạy ngầm)"}
          </span>
        </button>
      </div>
    </div>
  );
}
