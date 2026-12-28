"use client";
import React, { useEffect, useState, type MutableRefObject } from "react";
import type { HandState } from "@/lib/handTracking";
import { labCommandSign, type LabSign } from "@/lib/labGestures";
import "./HandGestureGuide.css";

type GuideSign = LabSign | "phone" | "fist" | "shaka" | "twoHands" | "thumb";
export function SymbolDrawing({ sign }: { sign: GuideSign }) {
  if(sign==="thumb")return <svg viewBox="0 0 76 76" aria-hidden="true"><g fill="#dfb99c" stroke="#755c47" strokeWidth="1.5" strokeLinejoin="round"><rect x="12" y="35" width="14" height="29" rx="3"/><path d="M26 59V35l7-11V12q0-6 5-5q6 1 5 9l-1 13h13q9 0 7 9l-5 19q-1 6-8 6H32Z"/><path d="M43 38h17M42 46h16M41 54h15" fill="none"/></g></svg>;
  if(sign==="twoHands")return <svg viewBox="0 0 76 76" aria-hidden="true">{[8,43].map(x=><g key={x} transform={`translate(${x} 5)`} fill="#dfb99c" stroke="#755c47" strokeWidth="1.5"><rect x="0" y="29" width="24" height="28" rx="7"/>{[0,6,12,18].map((f,i)=><rect key={f} x={f} y={10+Math.abs(i-1)*4} width="6" height={28-Math.abs(i-1)*4} rx="3"/>)}<path d="M0 45l-5-8q-5-4-6 1l6 14"/></g>)}</svg>;
  if (sign === "phone")
    return (
      <svg viewBox="0 0 76 76" aria-hidden="true">
        <rect
          x="23"
          y="8"
          width="32"
          height="58"
          rx="5"
          fill="#f5f7f2"
          stroke="#426852"
          strokeWidth="2"
        />
        <path
          d="M31 16h16M35 59h8M11 45V28m-4 6 4-7 4 7"
          stroke="#426852"
          fill="none"
          strokeWidth="2"
        />
      </svg>
    );
  const fingers =
    sign === "fist"
      ? [false, false, false, false]
      : sign === "pinky" || sign === "shaka"
        ? [false, false, false, true]
        : sign === "point"
          ? [true, false, false, false]
          : sign === "victory"
            ? [true, true, false, false]
            : [true, true, true, true];
  return (
    <svg viewBox="0 0 76 76" aria-hidden="true">
      <g
        fill="#e1b997"
        stroke="#755c47"
        strokeWidth="1.5"
        strokeLinejoin="round"
      >
        <path
          d={
            sign === "fist"
              ? "M23 64V42Q23 35 29 35H55Q59 35 59 41V48Q58 56 49 60V65Z"
              : "M23 64V47L14 36Q11 31 15 29Q18 27 22 33L26 38V35H58V48Q58 56 49 60V65Z"
          }
        />
        {fingers.map((open, i) => (
          <rect
            key={i}
            x={26 + i * 8}
            y={open ? [17, 9, 14, 23][i] : 33}
            width="8"
            height={open ? 43 - [17, 9, 14, 23][i] : 13}
            rx="4"
          />
        ))}
        <path d="M29 48q12-5 23 1" fill="none" />
      </g>
    </svg>
  );
}
export default function HandGestureGuide({
  hand,
  active,
  subject = "chemistry",
}: {
  hand: MutableRefObject<HandState>;
  active: boolean;
  subject?: "chemistry" | "physics" | "biology";
}) {
  const [sign, setSign] = useState<GuideSign>("neutral");
  const [detected, setDetected] = useState(false);
  useEffect(() => {
    const timer = setInterval(() => {
      setDetected(hand.current.detected);
      if (subject === "biology") {
        if(hand.current.leftHand.detected&&hand.current.rightHand.detected){setSign("twoHands");return;}
        const h = hand.current.rightHand?.detected
          ? hand.current.rightHand
          : hand.current.leftHand?.detected
            ? hand.current.leftHand
            : hand.current;
        setSign(
          !h?.detected
            ? "neutral"
            : h.isIndexExtended &&
                h.isMiddleExtended &&
                !h.isRingExtended &&
                !h.isPinkyExtended
              ? "victory"
              : h.isPinkyExtended && !h.isRingExtended &&
                  !h.isIndexExtended && !h.isMiddleExtended
                ? "pinky"
                : h.isThumbExtended&&!h.isIndexExtended&&!h.isMiddleExtended&&!h.isRingExtended&&!h.isPinkyExtended
                  ? "thumb"
                : h.isIndexExtended &&
                    !h.isMiddleExtended &&
                    !h.isRingExtended &&
                    !h.isPinkyExtended
                  ? "point"
                  : !h.isIndexExtended &&
                      !h.isMiddleExtended &&
                      !h.isRingExtended &&
                      !h.isPinkyExtended &&
                      (h.gesture === "GRAB" ||
                        h.gripStrength > 0.48 ||
                        h.extendedFingersCount <= 1)
                    ? "fist"
                    : "neutral",
        );
      } else setSign(labCommandSign(hand.current));
    }, 150);
    return () => clearInterval(timer);
  }, [hand, subject]);
  const physics = subject === "physics";
  const rows: { sign: GuideSign; title: string; detail: string }[] =
    subject === "biology"
      ? [
          {
            sign: "fist",
            title: "Nắm tay · xoay mô hình",
            detail:
              "Gập bốn ngón. Di chuyển bàn tay sang trái, phải, lên hoặc xuống để xoay góc quan sát. Xòe tay để dừng.",
          },
          {
            sign: "victory",
            title: "Hai ngón · cuộn bảng",
            detail:
              "Duỗi ngón trỏ và giữa, đưa con trỏ lên bảng rồi vuốt lên hoặc xuống để cuộn. Gập ngón giữa để dừng; thao tác này không phóng to mô hình.",
          },
          {
            sign: "twoHands",
            title: "Hai bàn tay · thu phóng",
            detail:
              "Đưa hai tay vào vùng mô hình rồi mở rộng hoặc khép lại để phóng to hoặc thu nhỏ.",
          },
          {sign:"thumb",title:"Ngón cái · phóng gần",detail:"Chỉ giơ ngón cái, gập bốn ngón còn lại trong vùng cơ thể toàn thân để phóng gần. Hạ ngón để dừng."},
          {sign:"pinky",title:"Ngón út · thu xa",detail:"Chỉ giơ ngón út khi con trỏ ở vùng mô hình toàn thân để thu xa. Hạ ngón để dừng. Không áp dụng trên bảng thông tin hoặc thanh trượt."},
          {
            sign: "point",
            title: "Ngón trỏ · chọn và kéo thanh",
            detail:
              "Ngón trỏ dùng để chọn cấu trúc trên cơ thể hoặc giữ trên nút 1,2 giây để chọn. Trên thanh Phân tách, giữ khoảng nửa giây rồi kéo trái/phải; gập ngón để thả.",
          },
        ]
      : [
          {
            sign: "pinky",
            title: physics
              ? "Ngón út · đổi thí nghiệm"
              : "Ngón út · mở / đóng tủ",
            detail:
              "Chỉ giơ ngón út, gập ba ngón còn lại. Giữ 0,7 giây; hạ tay trước lần ra lệnh tiếp theo.",
          },
          {
            sign: "point",
            title: "Ngón trỏ · trỏ và chọn",
            detail:
              "Chỉ giơ ngón trỏ. Giữ trên mục 1,2 giây; thanh xác nhận hiện tên mục và thời gian còn lại. Rời mục để hủy.",
          },
          {
            sign: "victory",
            title: physics
              ? "Hai ngón V · chạy / tạm dừng"
              : "Hai ngón · cuộn danh mục",
            detail: physics
              ? "Giơ ngón trỏ và ngón giữa, giữ 0,7 giây. Với bài đo tĩnh, ký hiệu này ghi một số đo."
              : "Giơ ngón trỏ và ngón giữa để lấy vị trí bắt đầu. Đưa tay lên: cuộn lên; đưa xuống: cuộn xuống. Hạ hai ngón để dừng, giơ lại để lấy vị trí mới. Ở đầu/cuối danh sách sẽ có thông báo.",
          },
          physics
            ? {
                sign: "palm",
                title: "Xòe tay · tạm dừng",
                detail:
                  "Xòe đủ bốn ngón, giữ 0,7 giây để dừng mô phỏng. Ký hiệu tay không kéo thiết bị.",
              }
            : {
                sign: "phone",
                title: "Điện thoại · cầm và di chuyển bình",
                detail:
                  "Ghép điện thoại để nâng, di chuyển và nghiêng bình. Camera tay chỉ ra lệnh cho giao diện; không cầm, kéo hoặc tự rót.",
              },
        ];
  const label = rows.find((row) => row.sign === sign)?.title;
  return (
    <section className="gesture-guide" aria-label="Bảng ký hiệu tay">
      <h3>Ký hiệu tay · lệnh điều khiển</h3>
      <p className="gesture-live-status" role="status">
        {!active
          ? "Camera đang tắt · xem ký hiệu trước khi bật"
          : !detected
            ? "Đưa cả bàn tay vào khung camera"
            : label
              ? `Đang nhận: ${label}`
              : "Đã thấy tay · hãy tạo một ký hiệu rõ ràng"}
      </p>
      <ol>
        {rows.map((row, i) => (
          <li key={row.sign} className={sign === row.sign ? "is-current" : ""}>
            <SymbolDrawing sign={row.sign} />
            <div>
              <strong>
                <span>0{i + 1}</span> {row.title}
              </strong>
              <p>{row.detail}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="gesture-note">
        {subject === "biology"
          ? "Xoay và thu phóng hoạt động trong lúc giữ ký hiệu. Xòe tay hoặc hạ tay để dừng. "
          : "Mỗi lần giữ ký hiệu chỉ ra một lệnh. Hạ tay rồi giơ lại để lặp. "}
        Đủ ánh sáng và giữ trọn các đầu ngón trong camera.
      </p>
    </section>
  );
}
