import type { BookSceneKind } from "./catalog";

/** Closed-form periodic animations use elapsed seconds, independent of frame rate. */
export function advanceBookClock(
  elapsed: number,
  deltaSeconds: number,
  playing: boolean,
) {
  if (!playing || !Number.isFinite(deltaSeconds) || deltaSeconds < 0)
    return elapsed;
  return elapsed + deltaSeconds;
}

export interface BookReading {
  label: string;
  value: string;
  detail: string;
}
export const bookNumber = (value: number, digits = 2) =>
  value.toLocaleString("vi-VN", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  });
/** Ideal 25 °C strong acid/base titration, including water autoionization at equivalence. */
export function neutralizationPH(baseMl: number) {
  const c =
    (0.01 * 0.01 - (0.01 * Math.max(0, baseMl)) / 1000) /
    (0.01 + Math.max(0, baseMl) / 1000);
  const h =
    c >= 0
      ? (c + Math.sqrt(c * c + 4e-14)) / 2
      : 2e-14 / (Math.sqrt(c * c + 4e-14) - c);
  return -Math.log10(h);
}
export function getBookReading(
  kind: BookSceneKind,
  value: number,
): BookReading {
  switch (kind) {
    case "pendulum":
      return {
        label: "Chu kỳ góc nhỏ T₀",
        value: `${bookNumber(2 * Math.PI * Math.sqrt(value / 9.81))} s`,
        detail: "g = 9,81 m/s² · biên độ 10°",
      };
    case "spring":
      return {
        label: "Chu kỳ T",
        value: `${bookNumber(2 * Math.PI * Math.sqrt(0.5 / value))} s`,
        detail: "m = 0,5 kg · không ma sát",
      };
    case "circuit":
      return {
        label: "Dòng điện I",
        value: `${bookNumber(value / 10)} A`,
        detail: `P = ${bookNumber((value * value) / 10)} W · R = 10 Ω`,
      };
    case "refraction":
      return {
        label: "Góc khúc xạ r",
        value: `${bookNumber((Math.asin(Math.sin((value * Math.PI) / 180) / 1.33) * 180) / Math.PI, 1)}°`,
        detail: "n₁ = 1 · n₂ = 1,33",
      };
    case "waves":
      return {
        label: "Bước sóng λ",
        value: `${bookNumber(2 / value)} m`,
        detail: "Tốc độ truyền v = 2 m/s",
      };
    case "gas":
      return {
        label: "Áp suất p",
        value: `${bookNumber(400 / value, 0)} kPa`,
        detail: "pV = 400 kPa·L · đẳng nhiệt",
      };
    case "atom":
      return {
        label:
          ["Carbon-12", "Nitrogen-14", "Oxygen-16"][value - 6] || "Nguyên tử",
        value: `${value}p · ${value}n · ${value}e`,
        detail: "Nguyên tử trung hòa · sơ đồ lớp electron",
      };
    case "water":
      return {
        label: "Góc H–O–H",
        value: "104,5°",
        detail: "Phân tử gấp khúc · mô hình quả cầu–thanh nối",
      };
    case "neutralization":
      return {
        label: "pH lý tưởng",
        value: bookNumber(neutralizationPH(value)),
        detail:
          value < 10
            ? "Axit dư · màu quy ước theo pH"
            : value > 10
              ? "Bazơ dư · màu quy ước theo pH"
              : "Điểm tương đương · 25°C",
      };
    case "silver":
      return {
        label: "Quan sát",
        value: value > 0 ? "AgCl trắng" : "Hai dung dịch trong",
        detail: "Thanh diễn tiến định tính, không phải % hiệu suất",
      };
    case "copper":
      return {
        label: "Quan sát",
        value: value > 0 ? "Cu(OH)₂ xanh lam" : "CuSO₄ xanh, NaOH trong",
        detail: "Trộn ở nhiệt độ phòng · minh họa định tính",
      };
    case "redox":
      return {
        label: "Quan sát",
        value: value > 0 ? "Cu đỏ nâu bám Fe" : "Fe và dung dịch CuSO₄",
        detail: "Lớp bám và thời gian chỉ là minh họa",
      };
    case "osmosis":
      return {
        label: "Dòng nước thuần ban đầu",
        value:
          value > 1
            ? "Trái → phải"
            : value < 1
              ? "Phải → trái"
              : "Cân bằng hai chiều",
        detail: "Phía trái = 1 đv · chất tan không qua màng",
      };
    case "photosynthesis":
      return {
        label: "Điều kiện ánh sáng",
        value: value > 0 ? "Có ánh sáng" : "Không chiếu sáng",
        detail: "Độ sáng không phải thang tốc độ quang hợp thực",
      };
    case "heart":
      return {
        label: "Chu kỳ nhịp minh họa",
        value: `${bookNumber(60 / value)} s`,
        detail: "Co giãn định tính, không mô tả từng pha của tim",
      };
    case "lungs":
      return {
        label: "Chu kỳ thở minh họa",
        value: `${bookNumber(60 / value)} s`,
        detail: "Co giãn định tính, không phải thể tích phổi thật",
      };
    default:
      return {
        label: "Độ phóng đại",
        value: `${bookNumber(value, 1)}×`,
        detail: "Mô hình cắt mở · màu và kích thước quy ước",
      };
  }
}
