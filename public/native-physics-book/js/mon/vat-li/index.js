// Nạp nội dung sách Vật lí THEO QUYỀN ĐỌC (giống Tin học). Tệp CÔNG KHAI: không import tĩnh tệp chương.
// Thêm chương: thêm vào chapter-files.js rồi bấm "Cập nhật mục lục chương" trong Dashboard.
import { makeToc } from './muc-luc-vl.js';
import { mathChapter } from './vl-math.js';
import { CHAPTER_FILES } from './chapter-files.js';

const META = await fetch(new URL('./chapters.json', import.meta.url), { cache: 'no-store' }).then((r) => r.json());

const stub = (m) => ({
  id: m.id, no: m.no, title: m.title, grade: m.grade || '', summary: m.summary || '', locked: true,
  pages: m.pages.map((title) => ({ title, html: '', scene() {} })),
});

// chương được đọc: lúc mở sách chỉ có tên chương + tên trang (chapters.json); mã chương tải khi mở tới (main.js gọi load())
function lazy(m, importer) {
  const L = { ...stub(m), locked: false };
  let job = null;
  L.load = () => (job ||= importer().then((real) => {
    Object.assign(L, real); delete L.load;
  }).catch((e) => {
    console.warn(`Không tải được ${m.file}:`, e.message);
    L.locked = true; delete L.load; // máy chủ từ chối (quyền vừa đổi) → coi như khoá
  }));
  return L;
}

/** access = { full, preview:[số chương] } do máy chủ trả. */
export async function loadLessons(access = { full: false, preview: [] }) {
  const can = (no) => access.full || access.preview.includes(no);
  // công thức trên trang chữ: a/b → phân số dọc, √(…) có gạch trên (vl-math.js)
  const CONTENT = META.chapters.map((m) => (can(m.no) && CHAPTER_FILES.includes(m.file)
    ? lazy(m, async () => mathChapter((await import(m.file)).default))
    : stub(m)));
  return [makeToc(CONTENT), ...CONTENT];
}
