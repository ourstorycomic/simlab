# Phạm vi mô hình SimLab tự dựng

## Sách tương tác

- **Vật lí:** 95 cảnh thuộc 8 chương dùng `authoredPhysicsScene` với từng bộ dụng cụ trong `scripts/native-physics/page-apparatus.mjs`. Không gọi hàm `scene` của chương gốc. Các bộ phận cơ sở và công thức dùng chung; mỗi trang có một bố cục dụng cụ/cấu trúc riêng. Danh mục cả ba môn nằm trong [BOOK_MODEL_CATALOG.md](BOOK_MODEL_CATALOG.md).
- **Hóa học:** hình học được tạo bằng code của SimLab trong `chemistry-activities.mjs`, `activity-shapes.mjs`, `science-models.mjs`. Cốc ở trang giới thiệu đã chuyển sang `authored-vessel.mjs`, không dùng bộ dựng cốc gốc.
- **Sinh học:** tiêu bản mở bài dùng `authored-biology.mjs`. Tế bào, tim, phổi được dựng từ hình học và đường cong; không tải GLB. Các trang hoạt động dùng bộ dựng cấu trúc của SimLab trong `biology-activities.mjs` và `activity-shapes.mjs`.

Đây là các **mô hình giảng dạy dạng sơ đồ**, không phải bản quét giải phẫu hay mô phỏng thực nghiệm đã được hiệu chuẩn. Tốc độ hình được làm chậm ở những quá trình quá nhanh; chú giải ghi rõ việc này. Các số đọc tính theo công thức riêng của từng chủ đề. Thư viện Three.js, engine sách và phần chữ không được coi là tác phẩm do SimLab tự viết toàn bộ.

## Ngoài bộ sách

Atlas cơ thể và những trình xem giải phẫu trong phòng Sinh học vẫn dùng dữ liệu giải phẫu/model có sẵn. Lần cập nhật này sửa giao diện và điểm chọn của các trình xem đó; **không tuyên bố toàn bộ model của toàn website đã trở thành tự dựng**. Không thay dữ liệu giải phẫu chi tiết bằng hình khối đơn giản để giả vờ đạt chỉ tiêu.

## Kiểm chứng

- `npm run test:models:authored`: dựng cả 95 cảnh, kiểm tra không trùng hình học hiển thị, thông số biên, số đọc hữu hạn, vòng đời và không gọi scene gốc.
- `npm run test:books`: kiểm tra thêm 72 cảnh Hóa/Sinh không trùng hình học hiển thị, số liệu, điều khiển và hệ thống sách. So sánh bỏ qua tên, chữ và màu; đây là kiểm tra cảnh trùng hoàn toàn, không phải đánh giá thẩm mỹ bằng GPU.
- `npm run test:books:http`: kiểm tra tài nguyên/module của bản đang phục vụ.

Nguồn và giấy phép của engine, chữ và các tài nguyên kế thừa vẫn được giữ. Thay mô hình không làm thay đổi quyền đối với các phần đó.
