# SuperBook3D — bản chạy cục bộ

Bản lưu phần giao diện công khai của https://superbook3d.com/, lấy ngày 23/12/2026. Giữ nguyên mã kệ sách, bìa sách, trình đọc 3D và nội dung đang được trang gốc phát hành miễn phí. Đây không phải toàn bộ mã nguồn hệ thống gốc.

## Chạy trên Windows

1. Giải nén toàn bộ thư mục nếu bạn dùng tệp ZIP.
2. Nhấp đúp **START.bat**. Máy cần có Node.js; máy đã tạo bộ này có sẵn Node.js.
3. Trình duyệt mở `http://127.0.0.1:4173`. Nếu cổng bận, xem địa chỉ mới trong cửa sổ lệnh.
4. Giữ cửa sổ lệnh mở trong khi đọc. Đóng nó hoặc nhấn Ctrl+C để dừng.

Hoặc chạy `node server.mjs` trong thư mục này rồi mở địa chỉ được in ra. Có thể chọn cổng bằng `node server.mjs --port=4200`. Không mở trực tiếp index.html bằng file:// vì JavaScript modules và dữ liệu sách cần HTTP.

## Có gì trong bộ này?

- Kệ 11 môn, bộ lọc nhóm môn, bìa sách và hiệu ứng tương tác của bản gốc.
- Hai sách có nội dung được phát hành trên bản gốc: **Vật lí** và **Tin học**. Các môn còn lại đang ở trạng thái sắp ra mắt theo dữ liệu nguồn.
- Trình đọc và mô hình 3D, mục lục, lật trang, tuỳ chỉnh và tiến độ đọc trong trình duyệt.
- Thư viện Three.js 0.160.0, phông chữ và môi trường Pyodide 0.26.4 được lưu kèm để phần đọc sách hoạt động cục bộ.
- Giao diện đăng nhập, tài khoản, quản trị để tham khảo. Bản cục bộ không có đăng nhập thật, gửi email, thanh toán, dữ liệu người dùng hoặc quyền quản trị của website gốc.

## Mã gốc và phần bổ sung

HTML/CSS/JavaScript trong `css/`, `fonts/`, `js/`, `sach/` được tải từ các đường dẫn công khai mà giao diện tham chiếu. Phông chữ Google và thư viện bên ngoài nằm trong `vendor/`. `source-manifest.json` ghi URL và SHA-256 lúc tải, trước khi chỉnh đường dẫn; `vendor-manifest.json` ghi các thư viện lưu kèm.

`server.mjs`, `START.bat` và `js/local-mode.js` được viết thêm cho bộ chạy cục bộ. Đường dẫn thư viện và phông chữ trong HTML, `cover-image.js`, `py-worker.js` được đổi sang bản lưu kèm. Trang tài khoản có thông báo chế độ cục bộ và vô hiệu hoá nhập thông tin đăng nhập.

`public-api-snapshot.json` lưu phản hồi **khách chưa đăng nhập** của catalog và quyền đọc. Tại thời điểm lấy, cả Tin học và Vật lí đều có `price: 0`, `full: true`, `reason: "free"`. Máy chủ cục bộ trả lại các phản hồi này cho trình đọc; không sửa cơ chế giới hạn quyền trong mã gốc. Các API ghi dữ liệu trả lỗi chưa triển khai.

Không có mã máy chủ gốc, cơ sở dữ liệu hay kho Git trong bộ này. Muốn vận hành thành dịch vụ có tài khoản và thanh toán cần xây backend riêng hoặc có bản sao hệ thống từ chủ sở hữu.

Tên thương hiệu, nội dung và tài nguyên gốc thuộc các chủ sở hữu tương ứng. Bộ này không cấp thêm quyền sử dụng hoặc phát hành lại. Three.js giữ giấy phép tại `vendor/three/LICENSE`; Pyodide dùng bản phát hành chính thức từ jsDelivr.
