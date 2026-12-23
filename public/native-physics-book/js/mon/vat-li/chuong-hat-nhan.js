// Chương 7 — Vật lí hạt nhân và phóng xạ (Vật lí 12, cuốn 1 Lý thuyết). Nguồn: docs/vat-ly-ly-thuyet.md › "Chương 7".
// Phong cách "minh hoạ mềm" (mem-kit.js + hn-kit.js). Người dùng duyệt kế hoạch 14 trải trang 2026-11-30:
// khối lượng hạt nhân ngoài tài liệu dùng bảng số tham khảo (NUCLIDES trong vl-core); không vẽ bom (k > 1 chỉ là biểu đồ bùng nổ);
// buồng nhiệt hạch hình xuyến là "minh hoạ"; tỉ lệ hạt α lệch/bật ngược ở 7.1 phóng đại ("minh hoạ"); số liều ở 7.13 là số minh hoạ.
import { page71 } from './hn-a.js';
import { page72 } from './hn-b.js';
import { page73 } from './hn-c.js';
import { page74 } from './hn-d.js';
import { page75 } from './hn-e.js';
import { page76 } from './hn-f.js';
import { page77 } from './hn-g.js';
import { page78 } from './hn-h.js';
import { page79 } from './hn-i.js';
import { page710 } from './hn-j.js';
import { page711 } from './hn-k.js';
import { page712 } from './hn-l.js';
import { page713 } from './hn-m.js';
import { page714 } from './hn-n.js';

export default {
  id: 'hat-nhan',
  no: 7,
  title: 'Vật lí hạt nhân',
  grade: 'Vật lí 12',
  summary: 'Thí nghiệm Rutherford, cấu tạo hạt nhân; năng lượng liên kết; phản ứng hạt nhân, phân hạch, nhiệt hạch; phóng xạ, chu kì bán rã, độ phóng xạ, ứng dụng và an toàn.',
  pages: [page71, page72, page73, page74, page75, page76, page77, page78, page79, page710, page711, page712, page713, page714],
};
