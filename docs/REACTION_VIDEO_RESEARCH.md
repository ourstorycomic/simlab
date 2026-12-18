# Bổ sung nguồn video phản ứng

## Kết quả

Đối chiếu `src/data/external-reaction-videos.json` và báo cáo được tạo bởi `npm run audit:media`:

- Giữ nguyên 84 video WebM đã có trong dự án, kèm tác giả và giấy phép.
- Bổ sung 109 nguồn YouTube cho 111 cặp chất còn thiếu và 4 trường hợp gia nhiệt. Một video có thể trình bày nhiều phép thử.
- Có nguồn cùng chất cho 142/182 cặp, tăng từ 31/182; gia nhiệt tăng từ 6/14 lên 10/14.
- **Chưa phủ toàn bộ:** còn 40 cặp và 4 trường hợp gia nhiệt chưa có nguồn phù hợp. Danh sách đầy đủ nằm trong [báo cáo độ phủ](REACTION_MEDIA_COVERAGE.md), đồng thời hiển thị trong thư viện video trên web.

## Phương pháp và giới hạn kiểm tra

Đã tìm theo công thức/tên tiếng Việt cho toàn bộ 151 cặp và 8 trường hợp gia nhiệt còn thiếu ở bản trước, sau đó tìm bổ sung bằng tên tiếng Anh và các nguồn giảng dạy. Lượt đầu thu được metadata cho 156/159 truy vấn; lượt bổ sung thu được 50/51 truy vấn. Kết quả tìm kiếm được xem xét để loại video chỉ cân bằng phương trình, hoạt hình và video dùng chất khác. Không lấy NaOH thay KOH, NaCl thay AlCl₃ hay Cu thay CuO để tăng số lượng.

Từng nguồn mới có mã video, tiêu đề gốc, tác giả, trang nguồn, các cặp chất được gắn và thời điểm kiểm tra oEmbed công khai. `verification: publisher-metadata` có nghĩa đã đối chiếu metadata của người đăng; **không có nghĩa đã xem hết từng video hoặc kiểm tra phát lại trên mọi thiết bị**. Môi trường hiện tại không mở được công cụ kiểm tra trình duyệt, nên kiểm thử trình phát được thực hiện bằng kết xuất HTML, đối chiếu liên kết và kiểm tra HTTP/metadata. Khả năng phát nhúng có thể khác theo tài khoản, khu vực hoặc cài đặt của chủ video.

Nguồn mới được đánh dấu cần đối chiếu điều kiện. Nồng độ, lượng chất, thứ tự thêm chất, gia nhiệt và chỉ thị có thể khác mô phỏng. Các video có nhiều phép thử có ghi chú chọn đúng đoạn. Với CuCl₂ + KOH, mô tả chính chủ chỉ rõ phần tạo Cu(OH)₂ từ **2:25**, nên trình phát mở tại mốc này; phần biure với lòng trắng trứng sau đó không được tính là cùng cặp hai chất.

Một số trường hợp chưa tìm được nguồn nằm ở nhóm chất chỉ thị với hydroxide ít tan, phản ứng với BaCO₃ và các điều kiện gia nhiệt đặc biệt. Cần kiểm chứng riêng điều kiện khoa học và nguồn thực nghiệm; không khẳng định mỗi kết quả do bộ quy tắc hiện tại trả về đều có thể minh họa bằng một video sẵn có trên mạng. Các mục này vẫn được giữ trong báo cáo, không bị xóa để làm đẹp tỷ lệ.

## Cách đưa video lên web

Video YouTube phát bằng [trình phát nhúng chính thức](https://developers.google.com/youtube/player_parameters), dùng miền `youtube-nocookie.com`, không tự phát và chỉ tạo iframe khi người dùng mở xem. Thumbnail lấy từ nhà cung cấp, có liên kết mở trang gốc và ghi công tác giả. Không tải xuống hay tái đăng các tệp video YouTube. Các video Commons đã lưu tại dự án vẫn giữ nguyên giấy phép và phát bằng trình phát HTML5.

Tra cứu cặp chất dùng bảng ánh xạ đã tạo sẵn; không dò toàn bộ danh sách nguồn ở mỗi lần tra phản ứng. Tìm kiếm hỗ trợ cả chỉ số dưới và chữ số thường, ví dụ `CuCl₂` / `CuCl2`.

## Kiểm tra hồi quy

`scripts/test-external-reaction-videos.tsx` kiểm tra nguồn/tác giả, tên miền hợp lệ, mã video, không gắn trùng cặp, thứ tự chất đảo ngược, cặp và chất gia nhiệt được bộ quy tắc hỗ trợ, thumbnail tải lười, không tải luồng video ở danh sách, mốc bắt đầu, referrer của iframe và đường dẫn mở nguồn. Bộ kiểm tra phản ứng tiếp tục đối chiếu 182 cặp qua 5 ngữ cảnh và toàn vẹn 84 tệp WebM cũ.
