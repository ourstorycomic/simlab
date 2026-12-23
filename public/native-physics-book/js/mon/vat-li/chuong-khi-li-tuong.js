// Chương 2 — Khí lí tưởng (Vật lí 12, cuốn 1 Lý thuyết). Nguồn nội dung: docs/vat-ly-ly-thuyet.md › "Chương 2".
// Trang ở khi-a.js (Boyle) … khi-f.js; số liệu tính bằng vl-core.js; mô hình vẽ theo phong cách minh hoạ mềm (vẽ lại 2026-11-30) bằng khi-mem.js + mem-kit.js.
// Bỏ Dạng 13 (công của khí, [CẦN KIỂM TRA — nâng cao]) theo duyệt của người dùng 2026-11-28.
import { page21, page22 } from './khi-b.js';
import { pageXiLanh } from './khi-a.js';
import { page24, page25 } from './khi-c.js';
import { page26, page27 } from './khi-d.js';
import { page28, page29 } from './khi-e.js';
import { page210, page211, page212 } from './khi-f.js';

export default {
  id: 'khi-li-tuong',
  no: 2,
  title: 'Khí lí tưởng',
  grade: 'Vật lí 12',
  summary: 'Mô hình động học phân tử, lượng chất, định luật Boyle, Charles, đẳng tích, phương trình trạng thái, Clapeyron, Dalton, động năng phân tử.',
  pages: [page21, page22, pageXiLanh, page24, page25, page26, page27, page28, page29, page210, page211, page212],
};
