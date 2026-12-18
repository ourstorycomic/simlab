"use client";

import React, { useEffect, useState } from "react";
import { Smartphone, CheckCircle2 } from "lucide-react";
import RemotePairingModal from "./RemotePairingModal";
import "./DeviceMotionControlBar.css";

interface Props {
  subject: "chemistry" | "physics" | "biology";
  onShake?: () => void;
  onPourTrigger?: () => void;
  className?: string;
}
export default function DeviceMotionControlBar({
  subject,
  className = "",
}: Props) {
  const [pairing, setPairing] = useState(false),
    [device, setDevice] = useState<string|null>(null);
  useEffect(() => {
    const open = () => {
      window.dispatchEvent(new CustomEvent("lab-input-mode", { detail: { mode: "phone" } }));
      setPairing(true);
    };
    window.addEventListener("open-remote-pairing", open);
    return () => window.removeEventListener("open-remote-pairing", open);
  }, []);
  return (
    <div className={`device-control-bar ${className}`}>
      <button className="device-pair-button" onClick={() => {
        window.dispatchEvent(new CustomEvent("lab-input-mode", { detail: { mode: "phone" } }));
        setPairing(true);
      }}>
        <Smartphone size={17} />{" "}
        {device ? "Xem kết nối điện thoại" : "Ghép điện thoại"}
      </button>
      <button
        className="device-pair-button"
        style={{ marginTop: 8 }}
        onClick={() =>
          window.dispatchEvent(new CustomEvent("open-phone-tracking-camera"))
        }
      >
        Bật webcam theo dõi tay cầm điện thoại
      </button>
      {device && (
        <p className="device-connected">
          <CheckCircle2 size={14} /> Đã ghép: {device}
        </p>
      )}
      <ol className="device-steps">
        <li>Quét QR hoặc nhập mã 6 số trên điện thoại.</li>
        <li>
          Trên điện thoại, chọn Bắt đầu điều khiển và cho phép cảm biến.
        </li>
        <li>
          {subject === "chemistry"
            ? "Giữ hình bình trên điện thoại. Đưa tay cầm điện thoại vào webcam, nâng và dịch tay để di chuyển bình; nghiêng điện thoại về phía cốc để rót. Thả hình bình để đặt xuống."
            : "Chuyển động nghiêng được gửi đến bàn đang mở. Bật quyền điều khiển trong bảng thiết lập của bài nếu có."}
        </li>
      </ol>
      <p className="device-note">
        Webcam theo dõi vị trí tay, điện thoại gửi góc nghiêng. Để lộ cổ tay và khớp ngón, không cần hướng màn hình về webcam. Có thể chọn điều khiển chạm khi không dùng webcam.
      </p>
      <RemotePairingModal
        isOpen={pairing}
        onClose={() => setPairing(false)}
        onConnectionChange={setDevice}
      />
    </div>
  );
}
