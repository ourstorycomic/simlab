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
    [device, setDevice] = useState("");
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
        Bật webcam theo dõi điện thoại
      </button>
      {device && (
        <p className="device-connected">
          <CheckCircle2 size={14} /> Đã ghép: {device}
        </p>
      )}
      <ol className="device-steps">
        <li>Quét QR hoặc nhập mã 6 số trên điện thoại.</li>
        <li>
          Chọn theo dõi bằng webcam để nâng và di chuyển bình thật; hoặc dùng
          cảm biến trên HTTPS.
        </li>
        <li>
          {subject === "chemistry"
            ? "Nâng và di chuyển điện thoại trước webcam để đưa lọ lên cốc. Giữ nút cho phép rót rồi nghiêng; thả để dừng."
            : "Chuyển động nghiêng được gửi đến bàn đang mở. Bật quyền điều khiển trong bảng thiết lập của bài nếu có."}
        </li>
      </ol>
      <p className="device-note">
        Nghiêng trái và lắc ngang không tự rót. Camera theo dõi dấu trên màn
        hình điện thoại. Chế độ chỉ cảm biến ước lượng vị trí ngắn hạn; có nút
        cân bằng lại.
      </p>
      <RemotePairingModal
        isOpen={pairing}
        onClose={() => setPairing(false)}
        onPhoneConnected={setDevice}
      />
    </div>
  );
}
