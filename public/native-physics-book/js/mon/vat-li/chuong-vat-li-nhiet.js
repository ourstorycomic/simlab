// Chương 1 — Vật lí nhiệt (Vật lí 12, cuốn 1 Lý thuyết). Nguồn nội dung: docs/vat-ly-ly-thuyet.md › "Chương 1".
// Trang ở nhiet-a.js … nhiet-e.js; số liệu tính bằng vl-core.js; dụng cụ dùng chung ở vl-lab.js.
import { page11, page12 } from './nhiet-a.js';
import { page13, page14 } from './nhiet-b.js';
import { page15, page16 } from './nhiet-c.js';
import { page17, page18 } from './nhiet-d.js';
import { page19, page110, page111 } from './nhiet-e.js';

export default {
  id: 'vat-li-nhiet',
  no: 1,
  title: 'Vật lí nhiệt',
  grade: 'Vật lí 12',
  summary: 'Cấu tạo chất, nội năng và định luật I, thang nhiệt độ, nhiệt dung riêng, chuyển thể, cân bằng nhiệt, hiệu suất đun nóng.',
  pages: [page11, page12, page13, page14, page15, page16, page17, page18, page19, page110, page111],
};
