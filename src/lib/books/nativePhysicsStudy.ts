// Original SimLab study prompts accompany, rather than rewrite, the sourced book.
export const PHYSICS_STUDY_PROMPTS: Record<
  string,
  { question: string; try: string }
> = {
  "vat-li-nhiet": {
    question:
      "Khi cấp nhiệt, đại lượng nào thay đổi và đại lượng nào giữ nguyên?",
    try: "Đặt một dự đoán, chạy mô hình rồi so sánh nhiệt độ và đồ thị ở hai thời điểm.",
  },
  "khi-li-tuong": {
    question:
      "Nếu chỉ thay đổi một thông số của khí, các thông số còn lại phản ứng thế nào?",
    try: "Giữ một điều kiện cố định. Thay đổi từng thông số riêng và ghi lại hai bộ số liệu.",
  },
  "tu-truong": {
    question: "Đổi chiều dòng điện có làm đổi chiều tác dụng của từ trường?",
    try: "Quan sát trạng thái ban đầu, đổi chiều một lần rồi đối chiếu hướng hiển thị trên mô hình.",
  },
  "cam-ung-dien-tu": {
    question: "Khi nào mô hình xuất hiện dòng điện cảm ứng?",
    try: "So sánh lúc chuyển động và đứng yên. Thử đổi chiều chuyển động và quan sát số chỉ.",
  },
  "xoay-chieu": {
    question: "Nhìn vào đồ thị, em nhận ra điều gì lặp lại theo thời gian?",
    try: "Chạy chậm, tìm hai trạng thái lặp lại rồi thử thay đổi một thông số của thiết bị.",
  },
  "song-dien-tu": {
    question: "Điểm nào đang dao động, còn hướng truyền sóng nằm ở đâu?",
    try: "Theo dõi một điểm cố định trước, sau đó quan sát cả mô hình để phân biệt hai chuyển động.",
  },
  "hat-nhan": {
    question: "Số liệu và mô hình đang cho em thấy sự biến đổi nào?",
    try: "Đọc chú giải trước khi chạy. Đối chiếu số lượng, đồ thị và trạng thái đầu/cuối.",
  },
  "on-tap-10-11": {
    question: "Em dự đoán kết quả bằng kiến thức nào đã học?",
    try: "Viết dự đoán, thay đổi một đại lượng, rồi dùng số liệu của mô hình để giải thích kết quả.",
  },
};
