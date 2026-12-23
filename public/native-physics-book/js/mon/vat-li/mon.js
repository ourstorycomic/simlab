// Thông tin môn Vật lí cho kệ sách và bìa sách 3D (nhẹ, không nạp nội dung).
// Đã có: Chương 1 Vật lí nhiệt (11 trải trang), Chương 2 Khí lí tưởng (12 trải trang), Chương 3 Từ trường (11 trải trang, phong cách mềm mem-kit), Chương 4 Cảm ứng điện từ (12 trải trang), Chương 5 Dòng điện xoay chiều (11 trải trang), Chương 6 Sóng điện từ (12 trải trang), Chương 7 Vật lí hạt nhân (14 trải trang), Chương 8 Ôn tập lớp 10–11 (12 trải trang).
// Nội dung lý thuyết nguồn: docs/vat-ly-ly-thuyet.md.
export default {
  id: 'vat-li',
  title: 'Vật lí',
  en: 'PHYSICS',
  group: 'tu-nhien',
  emblem: 'vat-li',
  grade: 'Lớp 12',
  available: true,
  cloth: '#24466e', spine: '#1d3a5c', groove: 0x16304d, gold: '#d9b46a',
  badge: '3D', tagline: 'Ôn thi Tốt nghiệp THPT', head: 'Sách 3D · Vật lí',
  summary: 'Dụng cụ thí nghiệm dựng đúng kích thước và số liệu của đề, có mặt cắt, đồng hồ đọc số và đồ thị chạy theo mô hình.',
  chapters: ['Vật lí nhiệt', 'Khí lí tưởng', 'Từ trường', 'Cảm ứng điện từ', 'Dòng điện xoay chiều', 'Sóng điện từ', 'Vật lí hạt nhân', 'Ôn tập lớp 10–11'],
  pages: 95,
  load: () => import('./index.js'),
};
