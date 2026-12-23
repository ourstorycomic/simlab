// Bộ biểu tượng nét (SVG tự vẽ) cho nút điều khiển sách Vật lí — thay cho emoji/kí tự (▶ 🖐 ✊ 🧭 ⇅ …) vốn trông sơ sài.
// Lưới 24×24, nét 1,8 bo tròn, màu theo chữ (currentColor) nên tự hợp với nút kính sáng/tối.
// Dùng: label: ic('hand', 'Bàn tay trái') ; đổi chữ lúc chạy: b.innerHTML = ic('hand', '…') (đừng dùng textContent — mất biểu tượng).

const S = (body, fill = false) =>
  `<svg class="vl-ic" viewBox="0 0 24 24" width="1.15em" height="1.15em" aria-hidden="true" style="vertical-align:-0.22em;margin-right:0.4em;flex:none" fill="${fill ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

const ICONS = {
  // tam giác bo góc (chạy)
  play: S('<path d="M8 5.6v12.8a1 1 0 0 0 1.5.86l10.2-6.4a1 1 0 0 0 0-1.72L9.5 4.74A1 1 0 0 0 8 5.6z" fill="currentColor" stroke="none"/>'),
  // ô vuông bo góc (dừng)
  stop: S('<rect x="6.5" y="6.5" width="11" height="11" rx="2.2" fill="currentColor" stroke="none"/>'),
  // khoá K: lưỡi dao xoay quanh chốt
  switchK: S('<circle cx="5" cy="17" r="1.8"/><circle cx="19" cy="17" r="1.8"/><path d="M6.4 15.8 16.5 7.5"/><path d="M3 20h18"/>'),
  // đổi chiều: hai mũi tên ngược nhau
  swap: S('<path d="M7 4v14"/><path d="m3.5 14.5 3.5 3.5 3.5-3.5"/><path d="M17 20V6"/><path d="m13.5 9.5 3.5-3.5 3.5 3.5"/>'),
  // bàn tay xoè (trái/phải dùng chung, ngón cái choãi)
  hand: S('<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11"/><path d="M11 10V4a1.5 1.5 0 0 1 3 0v6"/><path d="M14 10.5V5.5a1.5 1.5 0 0 1 3 0V12"/><path d="M17 9.5a1.5 1.5 0 0 1 3 0V15a7 7 0 0 1-7 7h-1.2a6 6 0 0 1-4.6-2.2L3.6 15.4a1.5 1.5 0 0 1 2.3-1.9L8 15.6"/>'),
  // nắm tay ôm dây (ngón cái dựng lên theo dây)
  fist: S('<path d="M10 22V2.5"/><path d="m7.6 5 2.4-2.5L12.4 5"/><path d="M10 9.5h5.2a1.8 1.8 0 0 1 0 3.6H10"/><path d="M10 13.1h5.6a1.8 1.8 0 0 1 0 3.6H10"/><path d="M10 16.7h4.6a1.8 1.8 0 0 1 0 3.6H10"/><path d="M10 9.5c-2.2 0-3.5 1.6-3.5 3.6v3.6c0 2 1.3 3.6 3.5 3.6"/>'),
  // lọ rắc mạt sắt
  sprinkle: S('<path d="M9 3h6l1 4H8z"/><path d="M8 7h8v4a4 4 0 0 1-8 0z"/><circle cx="6" cy="17" r="0.9" fill="currentColor" stroke="none"/><circle cx="10" cy="19" r="0.9" fill="currentColor" stroke="none"/><circle cx="13.5" cy="17.5" r="0.9" fill="currentColor" stroke="none"/><circle cx="17.5" cy="19.5" r="0.9" fill="currentColor" stroke="none"/><circle cx="8" cy="21.5" r="0.9" fill="currentColor" stroke="none"/><circle cx="15.5" cy="21.8" r="0.9" fill="currentColor" stroke="none"/>'),
  // la bàn
  compass: S('<circle cx="12" cy="12" r="9"/><path d="m12 5.6 2.4 6.4L12 18.4 9.6 12z" fill="currentColor" stroke-width="1.2"/><circle cx="12" cy="12" r="1.1" fill="#fff" stroke="none"/>'),
  // đường sức quanh nam châm
  lines: S('<rect x="9" y="10.5" width="6" height="3" rx="0.8" fill="currentColor" stroke="none"/><path d="M9 11.2C6 5 18 5 15 11.2"/><path d="M9 12.8C6 19 18 19 15 12.8"/><path d="M9 11C2.5 1.5 21.5 1.5 15 11" opacity=".55"/><path d="M9 13C2.5 22.5 21.5 22.5 15 13" opacity=".55"/>'),
  // nam châm thẳng hai màu
  bar: S('<rect x="3" y="8.5" width="9" height="7" rx="1.4" fill="currentColor" stroke="none" opacity="0.9"/><rect x="12" y="8.5" width="9" height="7" rx="1.4"/>'),
  // nam châm chữ U
  magnetU: S('<path d="M5 4v8a7 7 0 0 0 14 0V4"/><path d="M9 4v8a3 3 0 0 0 6 0V4"/><path d="M5 4h4M15 4h4"/><path d="M5 7.5h4M15 7.5h4" stroke-width="2.6"/>'),
  // bảng số liệu (ghi thêm dòng)
  table: S('<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M3.5 9.5h17M3.5 14.5h17M10 4.5v15"/>'),
  // tẩy (xoá)
  erase: S('<path d="m14.5 4.5 5 5-9 9H6l-2.5-2.5a1.4 1.4 0 0 1 0-2z"/><path d="m9.5 9.5 5 5"/><path d="M10.5 18.5H20"/>'),
  // con mắt (hiện/ẩn)
  eye: S('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>'),
  // —— Chương 4 ——
  // đẩy vào (mũi tên vào vạch đích)
  pushIn: S('<path d="M21 12H8"/><path d="m12 7-5 5 5 5"/><path d="M4 5v14"/>'),
  // kéo ra
  pullOut: S('<path d="M4 12h13"/><path d="m13 7 5 5-5 5"/><path d="M20 5v14"/>'),
  // quay (cung có mũi tên)
  rotate: S('<path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v4h-4"/>'),
  // thả rơi
  drop: S('<path d="M12 3v13"/><path d="m7 11 5 5 5-5"/><path d="M5 21h14"/>'),
  // hồng tâm (đưa về đúng số liệu đề)
  target: S('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/>'),
  // kính lúp (phóng to)
  zoom: S('<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/><path d="M8 10.5h5M10.5 8v5"/>'),
  // đồ thị
  graph: S('<path d="M4 4v16h16"/><path d="m7 15 4-6 3 4 5-7"/>'),
  // sóng âm
  wave: S('<path d="M2 12c2.5-6 5-6 7.5 0s5 6 7.5 0 3.5-4 5-2"/>'),
  // lắc (đèn pin lắc)
  shake: S('<rect x="9" y="4" width="6" height="16" rx="2.4"/><path d="M5 8.5c-1.3 2-1.3 5 0 7M19 8.5c1.3 2 1.3 5 0 7"/>'),
  // nồi trên bếp
  pot: S('<path d="M5 10h14v4.5a5 5 0 0 1-5 5h-4a5 5 0 0 1-5-5z"/><path d="M2.5 10h19"/><path d="M9.5 6.5c0-1.6 1.5-1.6 1.5-3.2M13.5 6.5c0-1.6 1.5-1.6 1.5-3.2"/>'),
  // pin / sạc
  battery: S('<rect x="3" y="7" width="16" height="10" rx="2"/><path d="M21 10.5v3"/><path d="m11.5 8.8-2 3.4h3l-2 3.4"/>'),
  // bánh xe (đinamo)
  wheel: S('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="1.6"/><path d="M12 3.5v6.9M12 13.6v6.9M3.5 12h6.9M13.6 12h6.9"/>'),
  // micro
  mic: S('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0"/><path d="M12 17.5V21M8.5 21h7"/>'),
  // —— Chương 5 ——
  // sóng sin (xoay chiều)
  sine: S('<path d="M2.5 12c1.6-5.5 3.4-5.5 5 0s3.4 5.5 5 0 3.4-5.5 5 0 2.4 3.6 4 2.6"/><path d="M2.5 12h19" opacity=".4"/>'),
  // phích cắm
  plug: S('<path d="M9 3v5M15 3v5"/><path d="M6.5 8h11v3.5a5.5 5.5 0 0 1-11 0z"/><path d="M12 17v4"/>'),
  // cột điện cao thế
  tower: S('<path d="M8.5 21 11 4h2l2.5 17"/><path d="M5 8h14M6.5 12.5h11"/><path d="m9.6 13-1 4.5 6.8-4.5M14.4 13l1 4.5-6.8-4.5"/>'),
  // nhà
  // máy in
  print: S('<path d="M7 8V3.5h10V8"/><rect x="3.5" y="8" width="17" height="8" rx="1.6"/><path d="M7 13.5h10V20.5H7z"/><path d="M9.5 16.5h5"/>'),
  home: S('<path d="M3.5 11 12 4l8.5 7"/><path d="M6 9.5V20h12V9.5"/><rect x="10" y="14" width="4" height="6" rx="0.6"/>'),
  // bàn là
  iron: S('<path d="M3 17h15.5a2.5 2.5 0 0 0 2.5-2.5c0-3.5-3.5-6.5-8-6.5H8"/><path d="M8 8c-1.5 0-3 .8-3.6 2.4L3 17"/><path d="M8 8V5.5h7"/>'),
  // ngọn lửa (nhiệt)
  flame: S('<path d="M12 21c-3.6 0-6-2.4-6-5.6 0-3.4 2.6-5 3.4-8.4 1.8 1.2 2.6 2.8 2.6 4.4 1-.8 1.6-2 1.6-3.4 2.6 1.8 4.4 4.4 4.4 7.4 0 3.2-2.4 5.6-6 5.6z"/>'),
  // chồng lá thép
  layers: S('<path d="m12 3.5 9 4.5-9 4.5-9-4.5z"/><path d="m3 12 9 4.5 9-4.5"/><path d="m3 16 9 4.5 9-4.5"/>'),
  // máy biến áp (hai cuộn trên lõi)
  coil: S('<rect x="3" y="4" width="18" height="16" rx="1.5"/><path d="M7 7.5v9M17 7.5v9"/><path d="M5 9h4M5 12h4M5 15h4M15 10h4M15 14h4"/>'),
  // tia sét (điện)
  bolt: S('<path d="M13.5 2.5 5.5 13.5h6l-1 8 8-11h-6z"/>'),
  // đồng hồ bấm giây
  clock: S('<circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V9.5"/><path d="M10 2.5h4M12 2.5V6"/><path d="m18.5 6.5 1.5-1.5"/>'),
  // tua-bin (cánh quạt)
  turbine: S('<circle cx="12" cy="12" r="2"/><path d="M12 10c-1-3.5 0-6.5 2-7.5 1.2 2.6.2 5.6-2 7.5zM13.7 13c3.5-.8 6.5.4 7.3 2.6-2.7 1-5.5-.2-7.3-2.6zM10.3 13c-2.6 2.5-5.7 3-7.5 1.6 1.7-2.2 4.8-2.8 7.5-1.6z"/>'),
  /* ---- Chương 7 ---- */
  // nguyên tử: hạt nhân + hai quỹ đạo
  atom: S('<circle cx="12" cy="12" r="1.8" fill="currentColor"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(120 12 12)"/>'),
  // phân hạch: một khối tròn vỡ đôi + tia
  split: S('<path d="M10 5.5a6.5 6.5 0 0 0 0 13"/><path d="M14 5.5a6.5 6.5 0 0 1 0 13"/><path d="M12 3v3M12 18v3M12 9.5v1M12 13.5v1"/>'),
  // nhiệt hạch: hai hạt nhập vào giữa
  merge: S('<circle cx="5" cy="12" r="2.5"/><circle cx="19" cy="12" r="2.5"/><circle cx="12" cy="12" r="3.2" fill="currentColor"/><path d="M7.8 12h.8M15.4 12h.8"/>'),
  plus: S('<circle cx="12" cy="12" r="9"/><path d="M12 7.5v9M7.5 12h9"/>'),
  minus: S('<circle cx="12" cy="12" r="9"/><path d="M7.5 12h9"/>'),
  // khiên (che chắn)
  shield: S('<path d="M12 3 4.5 6v5.5c0 4.4 3.2 8 7.5 9.5 4.3-1.5 7.5-5.1 7.5-9.5V6z"/>'),
  // tam diệp phóng xạ
  radiation: S('<circle cx="12" cy="12" r="1.6" fill="currentColor"/><path d="M12 9.8 9.3 5.2a7.5 7.5 0 0 1 5.4 0zM13.9 13.1l5.4.1a7.5 7.5 0 0 1-2.7 4.7zM10.1 13.1l-2.7 4.8a7.5 7.5 0 0 1-2.7-4.7z" fill="currentColor"/>'),
  // đồng xu
  coin: S('<ellipse cx="12" cy="12" rx="8.5" ry="8.5"/><ellipse cx="12" cy="12" rx="5.5" ry="5.5"/><path d="M12 9.5v5"/>'),
  // cân đĩa
  scale: S('<path d="M12 4v16M7 20h10M4 7h16"/><path d="M6 7 3.5 13h5zM18 7l-2.5 6h5z"/>'),
  // Mặt Trời
  sun: S('<circle cx="12" cy="12" r="4.5"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>'),
  // bước tiếp (tam giác + vạch)
  step: S('<path d="M6 5.6v12.8a1 1 0 0 0 1.5.86l8.2-6.4a1 1 0 0 0 0-1.72L7.5 4.74A1 1 0 0 0 6 5.6z"/><path d="M19 5v14"/>'),
  // xúc xắc (ngẫu nhiên)
  dice: S('<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="8.5" cy="8.5" r="1.2" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>'),
};

/** Chuỗi HTML cho nhãn nút: biểu tượng + chữ. */
export function ic(name, text = '') {
  return `${ICONS[name] || ''}${text ? `<span>${text}</span>` : ''}`;
}
