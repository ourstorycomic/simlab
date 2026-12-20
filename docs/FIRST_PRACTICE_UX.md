# Luồng thực hành cho người mới

## Hành vi

- `/start` là lối bắt đầu chung từ trang chủ và thanh điều hướng. Ba bài mẫu đưa thẳng tới thí nghiệm kết tủa, con lắc và tế bào; tách rõ lối vào lớp của học sinh/giáo viên. Trên điện thoại có liên kết nhảy nhanh tới từng môn.
- Hóa học có ba lựa chọn minh họa trực tiếp, dùng dữ liệu thí nghiệm hiện có. Thanh bước đổi theo trạng thái trống, một chất, đủ hai chất, đang mô phỏng và có kết quả. Chỉ dẫn nói rõ mô phỏng tự chạy khi thêm chất thứ hai. Nút Xem kết quả đưa tiêu điểm tới phương trình và tư liệu. Điều kiện nâng cao thu gọn khi ở nhiệt độ phòng, tự mở khi phản ứng cần điều kiện khác.
- Vật lý có gợi ý bài đầu tiên, ba bước thiết lập/quan sát/ghi số liệu, nút chạy ở đầu vùng thao tác trên điện thoại. Các thông số, mô hình và xuất số liệu được giữ.
- Sinh học ghi rõ cách chọn mẫu, xoay/phóng to và chọn điểm để đọc chi tiết. Danh mục và bảng chi tiết tiếp tục mở mặc định theo từng trình xem hiện có.
- Phòng Hóa học 3D chỉ rõ rót chất đầu, nạp chất tiếp theo, thêm chất thứ hai hoặc xem phân tích theo nội dung lọ/cốc. Trong lúc rót, chỉ dẫn yêu cầu đợi dòng chất dừng.
- Tổng quan giáo viên/học sinh có hành động tiếp theo dựa trên lớp, bài đã giao và bài cần làm. Không tạo dữ liệu lớp hay tài khoản giả.
- Hướng dẫn đã hoàn thành/bỏ qua tiếp tục dùng cùng khóa lưu hiện có. Hướng dẫn riêng ở trang Bắt đầu mở theo yêu cầu, tránh một lớp popup trước các lựa chọn đã có chỉ dẫn.

## Kiểm tra

Đã thực hiện trên trình duyệt local với kích thước laptop mặc định, 390 × 844 và 1440 × 900:

1. Chọn mẫu kết tủa, đợi mô phỏng, mở kết quả đúng phương trình AgNO₃/NaCl.
2. Trên điện thoại: vào từ trang Bắt đầu, chạy/tạm dừng con lắc và ghi một hàng số liệu có thông số và kết quả đo.
3. Mở mô hình tế bào, chọn Không bào trung tâm và xác nhận bảng chi tiết thay đổi.
4. Mở phòng 3D, rót CuSO₄ bằng chuột, xác nhận lời nhắc đổi chất, tìm và chọn NaOH trong tủ.
5. Kiểm tra bố cục hẹp, sửa thanh đầu tràn ngang và thu nhỏ nút trợ giúp nổi để không đè chữ trên nút chính. Đặt lại kích thước trình duyệt sau kiểm tra.

`npm test` bao gồm kiểm tra mới cho mẫu hóa học có phản ứng thật trong bộ quy tắc, hướng dẫn phù hợp hành vi tự chạy và các trạng thái bước. Bộ kiểm tra lưu tiến độ hướng dẫn xác nhận hoàn thành/bỏ qua vẫn được nhớ khi tạo lại trang. Kiểm tra HTTP đối chiếu 20 bài Vật lý và các tệp mô hình hiện có.

Đây là kiểm tra thao tác và bố cục, chưa phải nghiên cứu sử dụng với một nhóm học sinh mới. Không thay đổi mô hình vật lý/hóa học hay thuật toán cảm biến trong đợt sửa giao diện này.
