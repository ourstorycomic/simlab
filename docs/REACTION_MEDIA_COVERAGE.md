# Độ phủ video phản ứng

Báo cáo sinh bằng `npm run audit:media`.

- 84 video WebM lưu tại dự án, 109 nguồn YouTube phát qua trình phát của nhà cung cấp.
- 142/183 cặp được mô tả có nguồn cùng cặp chất (31 nguồn tại dự án, 111 nguồn YouTube).
- **41 cặp chưa có video đúng cặp**; giao diện ghi rõ và chỉ gợi ý video khác dưới nhãn tham khảo.
- 10/14 trường hợp gia nhiệt có nguồn video.

Các cặp đã được bộ quy tắc mô tả; không bao gồm cặp chưa có dữ liệu. Nguồn YouTube được đối chiếu tiêu đề, tác giả và metadata công khai; chưa kiểm tra toàn bộ nội dung phát lại. Cùng cặp chất vẫn cần đối chiếu nồng độ, trạng thái và thuốc thử bổ sung trong ghi chú video.

Có nguồn cùng cặp không có nghĩa mọi điều kiện đều trùng khớp: hãy đọc nồng độ, trạng thái, chất chỉ thị, xúc tác và thuốc thử bổ sung. Không khẳng định đã xem hết từng video hoặc có video cho mọi tổ hợp. Nguồn bên ngoài có thể thay đổi quyền nhúng; cửa sổ phát luôn có liên kết mở trang gốc.

| Cặp chất | Video | Ghi chú điều kiện |
|---|---|---|
| HCl + NaOH | [Trung hòa HCl và NaOH có phenolphtalein](https://commons.wikimedia.org/wiki/File:27._%D0%95%D0%B4%D0%BD%D0%BE%D1%81%D1%82%D0%B0%D0%B2%D0%BD%D0%B0_%D1%82%D0%B8%D1%82%D1%80%D0%B0%D1%86%D0%B8%D1%98%D0%B0.ogv) | Video có thêm phenolphtalein để nhìn điểm chuyển màu; HCl và NaOH riêng không có chất chỉ thị vẫn không màu. |
| HCl + NH₃ | [Amoniac và hiđro clorua · khói trắng NH₄Cl](https://commons.wikimedia.org/wiki/File:08._%D0%94%D0%B8%D1%80%D0%B5%D0%BA%D1%82%D0%BD%D0%B0_%D1%81%D0%B8%D0%BD%D1%82%D0%B5%D0%B7%D0%B0_%D0%BD%D0%B0_%D0%B0%D0%BC%D0%BE%D0%BD%D0%B8%D1%83%D0%BC_%D1%85%D0%BB%D0%BE%D1%80%D0%B8%D0%B4.webm) | Video dùng hơi NH₃ và HCl từ dung dịch đậm đặc tạo aerosol NH₄Cl trắng; dung dịch loãng trộn trực tiếp không cho cùng đám khói. |
| HCl + Ca(OH)₂ | **Chưa có video đúng cặp** | — |
| HCl + KOH | [HCl + KOH](https://www.youtube.com/watch?v=iex_y10Jkfk) | Nguồn Matthew Laurignano giới thiệu thí nghiệm Axit Clohidric + Kali Hidroxit. Video chuẩn độ KOH bằng HCl, có thuốc thử chỉ thị; màu quan sát phụ thuộc chỉ thị và điểm tương đương. |
| HCl + Ba(OH)₂ | **Chưa có video đúng cặp** | — |
| HCl + - | [HCl + Quỳ tím](https://www.youtube.com/watch?v=tRsCe1VV0J8) | Nguồn Vũ Thị Lê giới thiệu thí nghiệm Axit Clohidric + Giấy Quỳ Tím. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| HCl + C₁₄H₁₄N₃NaO₃S | [HCl + Metyl da cam · Metyl da cam + NaOH](https://www.youtube.com/watch?v=9gAZbO0FPns) | Nguồn Study To Foodie giới thiệu thí nghiệm Axit Clohidric + Metyl Da Cam, Metyl Da Cam + Natri Hidroxit. Video thử metyl da cam với cả HCl và NaOH; xem riêng phần axit hoặc bazơ tương ứng. |
| HCl + Zn | [So sánh đồng, sắt, magie, kẽm với HCl](https://commons.wikimedia.org/wiki/File:64._%D0%A5%D0%BB%D0%BE%D1%80%D0%BE%D0%B2%D0%BE%D0%B4%D0%BE%D1%80%D0%BE%D0%B4%D0%BD%D0%B0_%D0%BA%D0%B8%D1%81%D0%B5%D0%BB%D0%B8%D0%BD%D0%B0_%D1%81%D0%BE_%D1%80%D0%B0%D0%B7%D0%BB%D0%B8%D1%87%D0%BD%D0%B8_%D0%BC%D0%B5%D1%82%D0%B0%D0%BB%D0%B8.ogg) | Video so sánh bốn kim loại với HCl. Chọn đúng đoạn có nhãn kim loại; Cu không đẩy H₂ khỏi HCl loãng. |
| HCl + Fe | [So sánh đồng, sắt, magie, kẽm với HCl](https://commons.wikimedia.org/wiki/File:64._%D0%A5%D0%BB%D0%BE%D1%80%D0%BE%D0%B2%D0%BE%D0%B4%D0%BE%D1%80%D0%BE%D0%B4%D0%BD%D0%B0_%D0%BA%D0%B8%D1%81%D0%B5%D0%BB%D0%B8%D0%BD%D0%B0_%D1%81%D0%BE_%D1%80%D0%B0%D0%B7%D0%BB%D0%B8%D1%87%D0%BD%D0%B8_%D0%BC%D0%B5%D1%82%D0%B0%D0%BB%D0%B8.ogg) | Video so sánh bốn kim loại với HCl. Chọn đúng đoạn có nhãn kim loại; Cu không đẩy H₂ khỏi HCl loãng. |
| HCl + Mg | [So sánh đồng, sắt, magie, kẽm với HCl](https://commons.wikimedia.org/wiki/File:64._%D0%A5%D0%BB%D0%BE%D1%80%D0%BE%D0%B2%D0%BE%D0%B4%D0%BE%D1%80%D0%BE%D0%B4%D0%BD%D0%B0_%D0%BA%D0%B8%D1%81%D0%B5%D0%BB%D0%B8%D0%BD%D0%B0_%D1%81%D0%BE_%D1%80%D0%B0%D0%B7%D0%BB%D0%B8%D1%87%D0%BD%D0%B8_%D0%BC%D0%B5%D1%82%D0%B0%D0%BB%D0%B8.ogg) | Video so sánh bốn kim loại với HCl. Chọn đúng đoạn có nhãn kim loại; Cu không đẩy H₂ khỏi HCl loãng. |
| HCl + Al | [Al + HCl](https://www.youtube.com/watch?v=4kllLwJohy0) | Nguồn Vũ Thị Lê giới thiệu thí nghiệm Nhôm + Axit Clohidric. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| HCl + AgNO₃ | [AgNO₃ + HCl](https://www.youtube.com/watch?v=4XykFFAP-zs) | Nguồn Hóa học ABC giới thiệu thí nghiệm Bạc Nitrat + Axit Clohidric. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| HCl + Na₂CO₃ | [HCl + Na₂CO₃](https://www.youtube.com/watch?v=RZ9L0msVvrw) | Nguồn HÓA HỌC CƠ BẢN giới thiệu thí nghiệm Axit Clohidric + Natri Cacbonat. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| HCl + CaCO₃ | [Đá vôi với HCl; CO₂ làm đục nước vôi trong](https://commons.wikimedia.org/wiki/File:24._%D0%88%D0%B0%D0%B3%D0%BB%D0%B5%D1%80%D0%BE%D0%B4_%D0%B4%D0%B8%D0%BE%D0%BA%D1%81%D0%B8%D0%B4_%D1%81%D0%BE_%D0%B2%D0%B0%D1%80%D0%BE%D0%B2%D0%B0_%D0%B2%D0%BE%D0%B4%D0%B0.ogv) | Video có hai phần: CaCO₃ và HCl sinh CO₂; sau đó CO₂ làm đục nước vôi trong. CO₂ dư có thể làm kết tủa tan trở lại. |
| HCl + Cu(OH)₂ | [Cu(OH)₂ + HCl](https://www.youtube.com/watch?v=JRGgBvPih6g) | Nguồn Vũ Thị Lê giới thiệu thí nghiệm Đồng(II) Hidroxit + Axit Clohidric. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| HCl + Fe(OH)₃ | [Fe(OH)₃ + HCl](https://www.youtube.com/watch?v=SnBYy37XFMY) | Nguồn Cô Bích Ngọc Hóa học giới thiệu thí nghiệm Sắt(III) Hidroxit + Axit Clohidric. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| HCl + Fe(OH)₂ | [Fe(OH)₂ + HCl](https://www.youtube.com/watch?v=NTHRmrfGKBY) | Nguồn Cô Bích Ngọc Hóa học giới thiệu thí nghiệm Sắt(II) Hidroxit + Axit Clohidric. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| HCl + Al(OH)₃ | [Al(OH)₃ + HCl · Al(OH)₃ + NaOH](https://www.youtube.com/watch?v=zLxhjYihkbg) | Nguồn Quyến Vũ Văn giới thiệu thí nghiệm Nhôm Hidroxit + Axit Clohidric, Nhôm Hidroxit + Natri Hidroxit. Video gồm Al(OH)₃ với HCl và NaOH; lượng bazơ dư ảnh hưởng sự hòa tan kết tủa. |
| HCl + BaCO₃ | **Chưa có video đúng cặp** | — |
| HCl + FeS | [FeS + HCl](https://www.youtube.com/watch?v=TnjJq9zuuEg) | Nguồn Cô Bích Ngọc Hóa học giới thiệu thí nghiệm Sắt(II) Sunfua + Axit Clohidric. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| HCl + CuO | [CuO + HCl](https://www.youtube.com/watch?v=H5_MbsorBbA) | Nguồn Quyến Vũ Văn giới thiệu thí nghiệm Đồng(II) Oxit + Axit Clohidric. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| HCl + Al₂O₃ | [Al₂O₃ + HCl · Al₂O₃ + NaOH](https://www.youtube.com/watch?v=TETLJMZ5CAo) | Nguồn Chấu Lê giới thiệu thí nghiệm Nhôm Oxit + Axit Clohidric, Nhôm Oxit + Natri Hidroxit. Video gồm Al₂O₃ với HCl và NaOH; đối chiếu đúng ống nghiệm. |
| HCl + Na | [HCl + Na](https://www.youtube.com/watch?v=geUVBASwRU8) | Nguồn Ông giáo dạy hóa giới thiệu thí nghiệm Axit Clohidric + Natri. Natri trong dung dịch axit cũng tương tác với nước; nồng độ và lượng chất ảnh hưởng mức độ phản ứng. |
| HCl + K | [HCl + K](https://www.youtube.com/watch?v=53T5WZHQ_Ck) | Nguồn Jeremy Wolf giới thiệu thí nghiệm Axit Clohidric + Kali. Nguồn ghi HCl đặc. Kali trong dung dịch nước còn phản ứng với nước; không suy ra đây chỉ là phản ứng thế kim loại. |
| HCl + Ca | [Ca + HCl](https://www.youtube.com/watch?v=xYt_1sV43Ag) | Nguồn Toms Photos giới thiệu thí nghiệm Canxi + Axit Clohidric. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| HCl + K₂CrO₄ | **Chưa có video đúng cặp** | — |
| H₂SO₄ + NaOH | [H₂SO₄ + NaOH](https://www.youtube.com/watch?v=IYBJ4QYoHec) | Nguồn Quyến Vũ Văn giới thiệu thí nghiệm Axit Sunfuric + Natri Hidroxit. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| H₂SO₄ + KOH | **Chưa có video đúng cặp** | — |
| H₂SO₄ + Ba(OH)₂ | [Ba(OH)₂ + H₂SO₄](https://www.youtube.com/watch?v=PSjUyF5R6gY) | Nguồn Giac Cao Cu giới thiệu thí nghiệm Bari Hidroxit + Axit Sunfuric. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| H₂SO₄ + - | [H₂SO₄ + Quỳ tím](https://www.youtube.com/watch?v=rJh6-ixPtMw) | Nguồn Cô Bích Ngọc Hóa học giới thiệu thí nghiệm Axit Sunfuric + Giấy Quỳ Tím. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| H₂SO₄ + C₁₄H₁₄N₃NaO₃S | [H₂SO₄ + Metyl da cam](https://www.youtube.com/watch?v=S2LbPwpFFOw) | Nguồn khoowan giới thiệu thí nghiệm Axit Sunfuric + Metyl Da Cam. Video chuẩn độ H₂SO₄ có metyl da cam; bazơ chuẩn độ là thuốc thử bổ sung. |
| H₂SO₄ + Zn | [H₂SO₄ + Mg · H₂SO₄ + Zn](https://www.youtube.com/watch?v=abg9q5klxXs) | Nguồn Cô Bích Ngọc Hóa học giới thiệu thí nghiệm Axit Sunfuric + Magie, Axit Sunfuric + Kẽm. Video so sánh nhiều kim loại trong H₂SO₄ loãng; chọn đoạn Mg hoặc Zn tương ứng. |
| H₂SO₄ + Fe | [Sắt và axit sunfuric, điều chế sắt(II) sunfat](https://commons.wikimedia.org/wiki/File:P%C5%99%C3%ADprava_zelen%C3%A9_skalice.webm) | Video điều chế muối sắt(II) sunfat bằng thép và axit sunfuric; mẫu thép có tạp chất nên màu quan sát có thể khác sắt tinh khiết. |
| H₂SO₄ + Cu | [Thí nghiệm thực tế: Kim loại Đồng (Cu) tác dụng Axit Sunfuric đặc nóng (H₂SO₄)](/api/videos/dong-axit-sunfuric.mp4) | Hiện tượng phản ứng thực nghiệm ngoài đời: Khi đun nóng lá đồng trong axit sunfuric đặc H₂SO₄, đồng tan dần sinh bọt khí SO₂ mùi hắc nồng và dung dịch chuyển sang màu xanh lam đặc trưng của ion Cu²⁺ (muối CuSO₄). |
| H₂SO₄ + Mg | [H₂SO₄ + Mg · H₂SO₄ + Zn](https://www.youtube.com/watch?v=abg9q5klxXs) | Nguồn Cô Bích Ngọc Hóa học giới thiệu thí nghiệm Axit Sunfuric + Magie, Axit Sunfuric + Kẽm. Video so sánh nhiều kim loại trong H₂SO₄ loãng; chọn đoạn Mg hoặc Zn tương ứng. |
| H₂SO₄ + Al | [Al + H₂SO₄](https://www.youtube.com/watch?v=oyWn_ak4sZw) | Nguồn Hóa học ABC giới thiệu thí nghiệm Nhôm + Axit Sunfuric. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| H₂SO₄ + Na₂CO₃ | [H₂SO₄ + Na₂CO₃](https://www.youtube.com/watch?v=wzvmwNXtZss) | Nguồn Hóa học ABC giới thiệu thí nghiệm Axit Sunfuric + Natri Cacbonat. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| H₂SO₄ + BaCl₂ | [BaCl₂ + H₂SO₄](https://www.youtube.com/watch?v=1cwilG9iids) | Nguồn HÓA HỌC CƠ BẢN giới thiệu thí nghiệm Bari Clorua + Axit Sunfuric. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| H₂SO₄ + CaCO₃ | [CaCO₃ + H₂SO₄](https://www.youtube.com/watch?v=INrUJ8mGKhw) | Nguồn Science Sir giới thiệu thí nghiệm Canxi Cacbonat + Axit Sunfuric. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| H₂SO₄ + Cu(OH)₂ | [Cu(OH)₂ + H₂SO₄](https://www.youtube.com/watch?v=zikBJ5BxlUo) | Nguồn Vũ Thị Lê giới thiệu thí nghiệm Đồng(II) Hidroxit + Axit Sunfuric. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| H₂SO₄ + BaCO₃ | **Chưa có video đúng cặp** | — |
| H₂SO₄ + Ba(NO₃)₂ | [Ba(NO₃)₂ + H₂SO₄](https://www.youtube.com/watch?v=fsAcwMJz6N0) | Nguồn Science Sir giới thiệu thí nghiệm Bari Nitrat + Axit Sunfuric. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| H₂SO₄ + FeS | **Chưa có video đúng cặp** | — |
| H₂SO₄ + CuO | [CuO + H₂SO₄](https://www.youtube.com/watch?v=lNNu-sd0Oe8) | Nguồn Vũ Thị Lê giới thiệu thí nghiệm Đồng(II) Oxit + Axit Sunfuric. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| H₂SO₄ + K₂CrO₄ | [Cân bằng cromat–đicromat theo nồng độ](https://commons.wikimedia.org/wiki/File:Concentration_Effect_on_Chemical_Equilibrium_(chromate_and_dichromate).webm) | Màu cân bằng thay đổi theo môi trường axit/bazơ. |
| HNO₃ + KOH | **Chưa có video đúng cặp** | — |
| HNO₃ + - | **Chưa có video đúng cặp** | — |
| HNO₃ + C₁₄H₁₄N₃NaO₃S | **Chưa có video đúng cặp** | — |
| HNO₃ + Fe | [Fe + HNO₃](https://www.youtube.com/watch?v=k7uVD1SbPdA) | Nguồn HÓA HỌC CƠ BẢN giới thiệu thí nghiệm Sắt + Axit Nitric. Nguồn ghi axit nitric loãng. Với axit đặc nguội, sắt có thể bị thụ động hóa. |
| HNO₃ + Cu | [Thí nghiệm thực tế: Kim loại Đồng (Cu) tác dụng Axit Nitric (HNO₃)](/api/videos/dong-va-axit-nitric.mp4) | Video có sẵn minh họa axit nitric đặc sinh NO₂. Không đồng nhất video này với chế độ axit loãng đang chọn: sản phẩm khí ban đầu là NO. |
| HNO₃ + Al | [Al + HNO₃](https://www.youtube.com/watch?v=CKGZ4lRMh6A) | Nguồn Anh Vu Ngoc giới thiệu thí nghiệm Nhôm + Axit Nitric. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| HNO₃ + Ag | [Ag + HNO₃](https://www.youtube.com/watch?v=3aABoJ6QahU) | Nguồn HÓA HỌC CƠ BẢN giới thiệu thí nghiệm Bạc + Axit Nitric. Nguồn ghi axit nitric đặc và nóng; không dùng để suy ra hiện tượng với axit loãng. |
| HNO₃ + Na₂CO₃ | [HNO₃ + Na₂CO₃](https://www.youtube.com/watch?v=aylCzX6OTx0) | Nguồn Cô Bích Ngọc Hóa học giới thiệu thí nghiệm Axit Nitric + Natri Cacbonat. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| HNO₃ + CaCO₃ | [CaCO₃ + HNO₃](https://www.youtube.com/watch?v=oQogYI-V8fA) | Nguồn Cô Bích Ngọc Hóa học giới thiệu thí nghiệm Canxi Cacbonat + Axit Nitric. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| HNO₃ + Cu(OH)₂ | [Cu(OH)₂ + HNO₃](https://www.youtube.com/watch?v=Pt6oZXtaBlU) | Nguồn Cô Bích Ngọc Hóa học giới thiệu thí nghiệm Đồng(II) Hidroxit + Axit Nitric. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| HNO₃ + BaCO₃ | **Chưa có video đúng cặp** | — |
| HNO₃ + CuO | **Chưa có video đúng cặp** | — |
| CH₃COOH + NaOH | [CH₃COOH + NaOH](https://www.youtube.com/watch?v=9kWAE73pdpE) | Nguồn Quyến Vũ Văn giới thiệu thí nghiệm Axit Axetic + Natri Hidroxit. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| CH₃COOH + KOH | **Chưa có video đúng cặp** | — |
| CH₃COOH + - | [CH₃COOH + Quỳ tím](https://www.youtube.com/watch?v=Fd1eApG2cPU) | Nguồn Giac Cao Cu giới thiệu thí nghiệm Axit Axetic + Giấy Quỳ Tím. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| CH₃COOH + C₁₄H₁₄N₃NaO₃S | [CH₃COOH + Metyl da cam](https://www.youtube.com/watch?v=9CMZFa1hzXs) | Nguồn Science World With Rana Waseem giới thiệu thí nghiệm Axit Axetic + Metyl Da Cam. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| CH₃COOH + Na₂CO₃ | [CH₃COOH + Na₂CO₃](https://www.youtube.com/watch?v=gQ1v7O1PAvk) | Nguồn Cô Bích Ngọc Hóa học giới thiệu thí nghiệm Axit Axetic + Natri Cacbonat. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| CH₃COOH + CaCO₃ | [CaCO₃ + CH₃COOH](https://www.youtube.com/watch?v=qwXBj5FEmIg) | Nguồn Giac Cao Cu giới thiệu thí nghiệm Canxi Cacbonat + Axit Axetic. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| CH₃COOH + BaCO₃ | **Chưa có video đúng cặp** | — |
| CH₃COOH + C₂H₅OH | [CH₃COOH + C₂H₅OH](https://www.youtube.com/watch?v=T6-hdt-e6SM) | Nguồn Hóa học ABC giới thiệu thí nghiệm Axit Axetic + Etanol. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| NaOH + C₂₀H₁₄O₄ | [NaOH + Phenolphthalein](https://www.youtube.com/watch?v=Dpptx9I9CcA) | Nguồn Vũ Thị Lê giới thiệu thí nghiệm Natri Hidroxit + Phenolphthalein. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| NaOH + - | [NaOH + Quỳ tím](https://www.youtube.com/watch?v=otglmStt390) | Nguồn Quyến Vũ Văn giới thiệu thí nghiệm Natri Hidroxit + Giấy Quỳ Tím. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| NaOH + C₁₄H₁₄N₃NaO₃S | [HCl + Metyl da cam · Metyl da cam + NaOH](https://www.youtube.com/watch?v=9gAZbO0FPns) | Nguồn Study To Foodie giới thiệu thí nghiệm Axit Clohidric + Metyl Da Cam, Metyl Da Cam + Natri Hidroxit. Video thử metyl da cam với cả HCl và NaOH; xem riêng phần axit hoặc bazơ tương ứng. |
| NaOH + Al | [Al + NaOH](https://www.youtube.com/watch?v=QRthQfkBe8I) | Nguồn Cô Bích Ngọc Hóa học giới thiệu thí nghiệm Nhôm + Natri Hidroxit. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| NaOH + CuSO₄ | [CuSO₄ + NaOH](https://www.youtube.com/watch?v=S6qzhiY_j50) | Nguồn Vũ Thị Lê giới thiệu thí nghiệm Đồng(II) Sunfat + Natri Hidroxit. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| NaOH + FeSO₄ | [FeSO₄ + NaOH](https://www.youtube.com/watch?v=FKAAX9xHcj8) | Nguồn Hóa học ABC giới thiệu thí nghiệm Sắt(II) Sunfat + Natri Hidroxit. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| NaOH + FeCl₃ | [FeCl₃ + NaOH](https://www.youtube.com/watch?v=0_0u7bIhvMY) | Nguồn Cô Bích Ngọc Hóa học giới thiệu thí nghiệm Sắt(III) Clorua + Natri Hidroxit. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| NaOH + AgNO₃ | [AgNO₃ + NaOH](https://www.youtube.com/watch?v=C7NXtZdnYBk) | Nguồn Hóa học ABC giới thiệu thí nghiệm Bạc Nitrat + Natri Hidroxit. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| NaOH + Al(OH)₃ | [Al(OH)₃ + HCl · Al(OH)₃ + NaOH](https://www.youtube.com/watch?v=zLxhjYihkbg) | Nguồn Quyến Vũ Văn giới thiệu thí nghiệm Nhôm Hidroxit + Axit Clohidric, Nhôm Hidroxit + Natri Hidroxit. Video gồm Al(OH)₃ với HCl và NaOH; lượng bazơ dư ảnh hưởng sự hòa tan kết tủa. |
| NaOH + AlCl₃ | [AlCl₃ + NaOH](https://www.youtube.com/watch?v=2mSPILod2CE) | Nguồn Hóa học ABC giới thiệu thí nghiệm Nhôm Clorua + Natri Hidroxit. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| NaOH + FeCl₂ | [CuCl₂ + NaOH · FeCl₂ + NaOH](https://www.youtube.com/watch?v=CBLBp5pXs2Q) | Nguồn Quyến Vũ Văn giới thiệu thí nghiệm Đồng(II) Clorua + Natri Hidroxit, Sắt(II) Clorua + Natri Hidroxit. Video gồm nhiều muối; đối chiếu đúng đoạn CuCl₂ hoặc FeCl₂, không lấy màu kết tủa của muối khác. |
| NaOH + CuCl₂ | [CuCl₂ + NaOH · FeCl₂ + NaOH](https://www.youtube.com/watch?v=CBLBp5pXs2Q) | Nguồn Quyến Vũ Văn giới thiệu thí nghiệm Đồng(II) Clorua + Natri Hidroxit, Sắt(II) Clorua + Natri Hidroxit. Video gồm nhiều muối; đối chiếu đúng đoạn CuCl₂ hoặc FeCl₂, không lấy màu kết tủa của muối khác. |
| NaOH + Al₂O₃ | [Al₂O₃ + HCl · Al₂O₃ + NaOH](https://www.youtube.com/watch?v=TETLJMZ5CAo) | Nguồn Chấu Lê giới thiệu thí nghiệm Nhôm Oxit + Axit Clohidric, Nhôm Oxit + Natri Hidroxit. Video gồm Al₂O₃ với HCl và NaOH; đối chiếu đúng ống nghiệm. |
| NaOH + CH₃COOC₂H₅ | [CH₃COOC₂H₅ + NaOH](https://www.youtube.com/watch?v=_Aj-SUHGeUg) | Nguồn Jason Main giới thiệu thí nghiệm Etyl Axetat + Natri Hidroxit. Thủy phân ethyl acetate trong môi trường NaOH; thời gian, nhiệt độ và cách trộn ảnh hưởng tốc độ. |
| NaOH + K₂Cr₂O₇ | [Cân bằng cromat–đicromat theo nồng độ](https://commons.wikimedia.org/wiki/File:Concentration_Effect_on_Chemical_Equilibrium_(chromate_and_dichromate).webm) | Màu cân bằng thay đổi theo môi trường axit/bazơ. |
| NaOH + (RCOO)₃C₃H₅ | [Chất béo + NaOH](https://www.youtube.com/watch?v=KorZTnmmWnA) | Nguồn Hóa học ABC giới thiệu thí nghiệm Chất Béo (Dầu Ăn) + Natri Hidroxit. Phản ứng xà phòng hóa cần chất béo, NaOH và điều kiện gia nhiệt thích hợp. |
| NH₃ + C₂₀H₁₄O₄ | [NH₃ + Phenolphthalein](https://www.youtube.com/watch?v=T1_N1dJge-I) | Nguồn AKHA NOI CHANNEL giới thiệu thí nghiệm Amoniac + Phenolphthalein. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| NH₃ + - | [NH₃ + Quỳ tím](https://www.youtube.com/watch?v=OcA7YhT0Wcw) | Nguồn ChemJungle giới thiệu thí nghiệm Amoniac + Giấy Quỳ Tím. Phép thử khí NH₃ cần giấy quỳ ẩm; không dùng giấy khô để đối chiếu. |
| NH₃ + C₁₄H₁₄N₃NaO₃S | [Metyl da cam + NH₃](https://www.youtube.com/watch?v=x7JdNgiJzHY) | Nguồn Dk Studentoo giới thiệu thí nghiệm Metyl Da Cam + Amoniac. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| Ca(OH)₂ + C₂₀H₁₄O₄ | [Ca(OH)₂ + Phenolphthalein](https://www.youtube.com/watch?v=r69ffMyNWdM) | Nguồn Cô Trang Vũ - Hóa học giới thiệu thí nghiệm Nước Vôi Trong + Phenolphthalein. Ca(OH)₂ được tạo tại chỗ từ CaO và nước, sau đó thử phenolphthalein. |
| Ca(OH)₂ + - | [Ca(OH)₂ + Quỳ tím](https://www.youtube.com/watch?v=c-lhLDKek1g) | Nguồn Emily Chemistry Aerobic giới thiệu thí nghiệm Nước Vôi Trong + Giấy Quỳ Tím. Ca(OH)₂ được tạo tại chỗ từ CaO và nước, sau đó thử quỳ tím. |
| Ca(OH)₂ + C₁₄H₁₄N₃NaO₃S | **Chưa có video đúng cặp** | — |
| Ca(OH)₂ + CO₂ | [Đá vôi với HCl; CO₂ làm đục nước vôi trong](https://commons.wikimedia.org/wiki/File:24._%D0%88%D0%B0%D0%B3%D0%BB%D0%B5%D1%80%D0%BE%D0%B4_%D0%B4%D0%B8%D0%BE%D0%BA%D1%81%D0%B8%D0%B4_%D1%81%D0%BE_%D0%B2%D0%B0%D1%80%D0%BE%D0%B2%D0%B0_%D0%B2%D0%BE%D0%B4%D0%B0.ogv) | Video có hai phần: CaCO₃ và HCl sinh CO₂; sau đó CO₂ làm đục nước vôi trong. CO₂ dư có thể làm kết tủa tan trở lại. |
| KOH + C₂₀H₁₄O₄ | [KOH + Phenolphthalein](https://www.youtube.com/watch?v=ohXSDLTVTnQ) | Nguồn STRANGERHOAHOC giới thiệu thí nghiệm Kali Hidroxit + Phenolphthalein. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| KOH + - | [KOH + Quỳ tím](https://www.youtube.com/watch?v=HFKJ5VWOSwY) | Nguồn V.G TUTORIAL DEWAS (SWAPNIL sir)  giới thiệu thí nghiệm Kali Hidroxit + Giấy Quỳ Tím. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| KOH + C₁₄H₁₄N₃NaO₃S | [KOH + Metyl da cam](https://www.youtube.com/watch?v=fsKYEIrHsnQ) | Nguồn Knockout Science XYZ giới thiệu thí nghiệm Kali Hidroxit + Metyl Da Cam. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| KOH + Al | [Al + KOH](https://www.youtube.com/watch?v=nejJvuFaMtY) | Nguồn Wood Ant giới thiệu thí nghiệm Nhôm + Kali Hidroxit. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| KOH + CuSO₄ | [CuSO₄ + KOH](https://www.youtube.com/watch?v=3g2Y8fxlkAY) | Nguồn HÓA HỌC CƠ BẢN giới thiệu thí nghiệm Đồng(II) Sunfat + Kali Hidroxit. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| KOH + FeSO₄ | [FeSO₄ + KOH](https://www.youtube.com/watch?v=OK2NOVwjn3Q) | Nguồn Science Sir giới thiệu thí nghiệm Sắt(II) Sunfat + Kali Hidroxit. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| KOH + FeCl₃ | [Kết tủa sắt(III) hiđroxit](https://commons.wikimedia.org/wiki/File:Vlo%C4%8Dkov%C3%A1n%C3%AD.webm) | Dung dịch sắt(III) clorua và kali hiđroxit tạo kết tủa sắt(III) hiđroxit. |
| KOH + AgNO₃ | [AgNO₃ + KOH](https://www.youtube.com/watch?v=N557-pgS358) | Nguồn nauka2000 giới thiệu thí nghiệm Bạc Nitrat + Kali Hidroxit. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| KOH + Al(OH)₃ | **Chưa có video đúng cặp** | — |
| KOH + AlCl₃ | [AlCl₃ + KOH](https://www.youtube.com/watch?v=vRZ3hDXShMs) | Nguồn KYPE-EDUCATION  giới thiệu thí nghiệm Nhôm Clorua + Kali Hidroxit. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| KOH + CuCl₂ | [CuCl₂ + KOH](https://www.youtube.com/watch?v=roxe4gZP0Nw) | Nguồn elm zai chị Nguyệt. giới thiệu thí nghiệm Đồng(II) Clorua + Kali Hidroxit. Mở từ 2:25: KOH tác dụng với CuCl₂ tạo Cu(OH)₂. Phần sau 4:11 là phép thử biure có thêm lòng trắng trứng, không phải chỉ hai chất trên bàn. |
| KOH + Al₂O₃ | **Chưa có video đúng cặp** | — |
| KOH + K₂Cr₂O₇ | [Cân bằng cromat–đicromat theo nồng độ](https://commons.wikimedia.org/wiki/File:Concentration_Effect_on_Chemical_Equilibrium_(chromate_and_dichromate).webm) | Màu cân bằng thay đổi theo môi trường axit/bazơ. |
| Ba(OH)₂ + C₂₀H₁₄O₄ | **Chưa có video đúng cặp** | — |
| Ba(OH)₂ + - | [Ba(OH)₂ + Quỳ tím](https://www.youtube.com/watch?v=EU5_A84aWWg) | Nguồn Stoddard Tutoring giới thiệu thí nghiệm Bari Hidroxit + Giấy Quỳ Tím. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| Ba(OH)₂ + C₁₄H₁₄N₃NaO₃S | **Chưa có video đúng cặp** | — |
| Ba(OH)₂ + CuSO₄ | [Ba(OH)₂ + CuSO₄](https://www.youtube.com/watch?v=v6VGp_iYAJ4) | Nguồn Portal Popularnonaukowy Biomist giới thiệu thí nghiệm Bari Hidroxit + Đồng(II) Sunfat. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| Ba(OH)₂ + FeCl₃ | [Ba(OH)₂ + FeCl₃](https://www.youtube.com/watch?v=2n8Fa6ZA5RE) | Nguồn Science Sir giới thiệu thí nghiệm Bari Hidroxit + Sắt(III) Clorua. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| Ba(OH)₂ + Na₂CO₃ | [Ba(OH)₂ + Na₂CO₃](https://www.youtube.com/watch?v=xi5SlbMkGLE) | Nguồn Neorganik Ximiya giới thiệu thí nghiệm Bari Hidroxit + Natri Cacbonat. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| Ba(OH)₂ + Na₂SO₄ | **Chưa có video đúng cặp** | — |
| Ba(OH)₂ + CO₂ | **Chưa có video đúng cặp** | — |
| C₂₀H₁₄O₄ + Cu(OH)₂ | **Chưa có video đúng cặp** | — |
| C₂₀H₁₄O₄ + Fe(OH)₃ | **Chưa có video đúng cặp** | — |
| C₂₀H₁₄O₄ + Fe(OH)₂ | **Chưa có video đúng cặp** | — |
| C₂₀H₁₄O₄ + Al(OH)₃ | **Chưa có video đúng cặp** | — |
| - + Cu(OH)₂ | **Chưa có video đúng cặp** | — |
| - + Fe(OH)₃ | **Chưa có video đúng cặp** | — |
| - + Fe(OH)₂ | **Chưa có video đúng cặp** | — |
| - + Al(OH)₃ | **Chưa có video đúng cặp** | — |
| - + HBr | **Chưa có video đúng cặp** | — |
| - + H₃PO₄ | **Chưa có video đúng cặp** | — |
| C₁₄H₁₄N₃NaO₃S + Cu(OH)₂ | **Chưa có video đúng cặp** | — |
| C₁₄H₁₄N₃NaO₃S + Fe(OH)₃ | **Chưa có video đúng cặp** | — |
| C₁₄H₁₄N₃NaO₃S + Fe(OH)₂ | **Chưa có video đúng cặp** | — |
| C₁₄H₁₄N₃NaO₃S + Al(OH)₃ | **Chưa có video đúng cặp** | — |
| C₁₄H₁₄N₃NaO₃S + HBr | **Chưa có video đúng cặp** | — |
| C₁₄H₁₄N₃NaO₃S + H₃PO₄ | **Chưa có video đúng cặp** | — |
| Zn + CuSO₄ | [CuSO₄ + Zn](https://www.youtube.com/watch?v=YQLSWJOWJ18) | Nguồn Cô Bích Ngọc Hóa học giới thiệu thí nghiệm Đồng(II) Sunfat + Kẽm. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| Zn + CuCl₂ | [CuCl₂ + Zn](https://www.youtube.com/watch?v=D-PgelrCiIc) | Nguồn nauka2000 giới thiệu thí nghiệm Đồng(II) Clorua + Kẽm. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| Fe + CuSO₄ | [Sắt và dung dịch đồng(II) sunfat](https://commons.wikimedia.org/wiki/File:Reaction_of_copper_sulfate_with_iron.webm) | Sắt đẩy đồng khỏi dung dịch muối đồng; quan sát đồng bám và thay đổi màu dung dịch. |
| Fe + FeCl₃ | [Fe + FeCl₃](https://www.youtube.com/watch?v=omKTe0ZkviM) | Nguồn Ông giáo dạy hóa giới thiệu thí nghiệm Sắt + Sắt(III) Clorua. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| Fe + AgNO₃ | [AgNO₃ + Fe](https://www.youtube.com/watch?v=s4oo3gyppRU) | Nguồn HÓA HỌC CƠ BẢN giới thiệu thí nghiệm Bạc Nitrat + Sắt. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| Fe + CuCl₂ | [CuCl₂ + Fe](https://www.youtube.com/watch?v=kZR6BuTHNyI) | Nguồn nauka2000 giới thiệu thí nghiệm Đồng(II) Clorua + Sắt. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| Fe + Cl₂ | [Cl₂ + Fe](https://www.youtube.com/watch?v=Rx2J4cLKR7c) | Nguồn Hóa học ABC giới thiệu thí nghiệm Khí Clo + Sắt. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| Cu + FeCl₃ | [Cu + FeCl₃](https://www.youtube.com/watch?v=3TH4av92f6I) | Nguồn Alex Blokhuis giới thiệu thí nghiệm Đồng + Sắt(III) Clorua. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| Cu + AgNO₃ | [AgNO₃ + Cu](https://www.youtube.com/watch?v=YiKCU-tOZ1U) | Nguồn Hóa học ABC giới thiệu thí nghiệm Bạc Nitrat + Đồng. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| Cu + Cl₂ | [Cl₂ + Cu](https://www.youtube.com/watch?v=m_WXK1ghpTQ) | Nguồn Hóa học ABC giới thiệu thí nghiệm Khí Clo + Đồng. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| Mg + CuSO₄ | [CuSO₄ + Mg](https://www.youtube.com/watch?v=8UJZTOtEIzM) | Nguồn Đức Nguyễn giới thiệu thí nghiệm Đồng(II) Sunfat + Magie. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| Mg + AlCl₃ | **Chưa có video đúng cặp** | — |
| Mg + CuCl₂ | [CuCl₂ + Mg](https://www.youtube.com/watch?v=MtH5Alm0reE) | Nguồn teachmechemistry giới thiệu thí nghiệm Đồng(II) Clorua + Magie. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| Al + CuSO₄ | [Al + CuSO₄](https://www.youtube.com/watch?v=yI4iDWGELsI) | Nguồn Vũ Thị Lê giới thiệu thí nghiệm Nhôm + Đồng(II) Sunfat. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| Al + AgNO₃ | [AgNO₃ + Al](https://www.youtube.com/watch?v=NNAEGchdSj4) | Nguồn THẦY NGUYỄN BẢO TOÀN                       giới thiệu thí nghiệm Bạc Nitrat + Nhôm. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| Al + CuCl₂ | [Al + CuCl₂](https://www.youtube.com/watch?v=9yZdZmJjero) | Nguồn Ông giáo dạy hóa giới thiệu thí nghiệm Nhôm + Đồng(II) Clorua. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| Al + CuO | [Nhiệt nhôm với đồng oxit](https://commons.wikimedia.org/wiki/File:Copper_oxide_aluminothermic_reaction.webm) | Phản ứng nhiệt nhôm cần năng lượng kích hoạt; video dùng điều kiện riêng. |
| Al + Fe₂O₃ | [Phản ứng nhiệt nhôm](https://commons.wikimedia.org/wiki/File:Thermit_Reaction.webm) | Video có bước mồi phản ứng; trộn bột ở nhiệt độ phòng chưa tự cháy. |
| NaCl + AgNO₃ | [So sánh kết tủa bạc cromat và bạc clorua](https://commons.wikimedia.org/wiki/File:Precipitation_of_Ag2CrO4_and_AgCl.webm) | Video so sánh hai kết tủa bạc khác nhau; màu phụ thuộc anion. |
| CuSO₄ + Na | [CuSO₄ + Na](https://www.youtube.com/watch?v=TJGijVdBe8I) | Nguồn Hóa học ABC giới thiệu thí nghiệm Đồng(II) Sunfat + Natri. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| CuSO₄ + K | **Chưa có video đúng cặp** | — |
| FeSO₄ + KMnO₄ | [FeSO₄ + KMnO₄](https://www.youtube.com/watch?v=99VqalZNSwg) | Nguồn Cô Bích Ngọc Hóa học giới thiệu thí nghiệm Sắt(II) Sunfat + Kali Pemanganat. Video có bổ sung H₂SO₄ để tạo môi trường axit; không tương đương việc trộn FeSO₄ và KMnO₄ ở mọi pH. |
| FeCl₃ + AgNO₃ | [AgNO₃ + FeCl₃](https://www.youtube.com/watch?v=KZwOb6RmYbw) | Nguồn HÓA HỌC CƠ BẢN giới thiệu thí nghiệm Bạc Nitrat + Sắt(III) Clorua. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| FeCl₃ + KSCN | [Sắt(III) và thiocyanat · phức màu đỏ](https://commons.wikimedia.org/wiki/File:92._%D0%92%D0%B5%D1%88%D1%82%D0%B0%D1%87%D0%BA%D0%B0_%D0%BA%D1%80%D0%B2.ogg) | Tạo phức sắt(III)–thiocyanat màu đỏ; màu thay đổi theo nồng độ và cân bằng tạo phức. |
| FeCl₃ + Na | [FeCl₃ + Na](https://www.youtube.com/watch?v=-0nm7arh3zs) | Nguồn Quyến Vũ Văn giới thiệu thí nghiệm Sắt(III) Clorua + Natri. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| AgNO₃ + KI | [AgNO₃ + KI](https://www.youtube.com/watch?v=NoWa0p4J2f8) | Nguồn Cô Bích Ngọc Hóa học giới thiệu thí nghiệm Bạc Nitrat + Kali Iodua. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| AgNO₃ + AlCl₃ | **Chưa có video đúng cặp** | — |
| AgNO₃ + C₆H₁₂O₆ | [Thí nghiệm tráng gương](https://commons.wikimedia.org/wiki/File:Giant_Mirror.webm) | Tráng bạc dùng thuốc thử Tollens trong môi trường amoniac và điều kiện gia nhiệt phù hợp. Video có thêm thuốc thử; chỉ hai chất được chọn chưa mô tả toàn bộ quy trình. |
| AgNO₃ + CuCl₂ | [AgNO₃ + CuCl₂](https://www.youtube.com/watch?v=o1ueorl2Wbc) | Nguồn HyperSquarePlasmid giới thiệu thí nghiệm Bạc Nitrat + Đồng(II) Clorua. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| KMnO₄ + C₂H₄ | [Br₂ + C₂H₄ · C₂H₄ + KMnO₄](https://www.youtube.com/watch?v=RkPQS5iELLk) | Nguồn Hóa học ABC giới thiệu thí nghiệm Nước Brom + Khí Etilen, Khí Etilen + Kali Pemanganat. Video gồm nhiều phép thử ethylene; chọn phần Br₂ hoặc KMnO₄ tương ứng. |
| Na₂CO₃ + BaCl₂ | [BaCl₂ + Na₂CO₃](https://www.youtube.com/watch?v=vZyDT0CJviM) | Nguồn Vũ Thị Lê giới thiệu thí nghiệm Bari Clorua + Natri Cacbonat. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| Na₂CO₃ + CaCl₂ | **Chưa có video đúng cặp** | — |
| BaCl₂ + Na₂SO₄ | [BaCl₂ + Na₂SO₄](https://www.youtube.com/watch?v=HHctVwfKwVs) | Nguồn Vũ Thị Lê giới thiệu thí nghiệm Bari Clorua + Natri Sunfat. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| Pb(NO₃)₂ + KI | [Kết tủa và tinh thể mưa vàng](https://commons.wikimedia.org/wiki/File:Golden_rain_demonstration.webm) | Mưa vàng còn có bước hòa tan nóng và làm nguội; không chỉ là trộn hai dung dịch. |
| KI + Cl₂ | [Cl₂ + KI](https://www.youtube.com/watch?v=pttqoyl4tCc) | Nguồn HÓA HỌC CƠ BẢN giới thiệu thí nghiệm Khí Clo + Kali Iodua. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| KI + Br₂ | [Br₂ + KI](https://www.youtube.com/watch?v=-3jIhFjb8m4) | Nguồn Quyến Vũ Văn giới thiệu thí nghiệm Nước Brom + Kali Iodua. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| Na₂SO₄ + Ba(NO₃)₂ | [Ba(NO₃)₂ + Na₂SO₄](https://www.youtube.com/watch?v=iko-QM1xwCg) | Nguồn Science Sir giới thiệu thí nghiệm Bari Nitrat + Natri Sunfat. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| Cu(OH)₂ + C₆H₁₂O₆ | [Phép thử Fehling với đường khử](https://commons.wikimedia.org/wiki/File:116._%D0%A4%D0%B5%D0%BB%D0%B8%D0%BD%D0%B3%D0%BE%D0%B2%D0%B0_%D1%80%D0%B5%D0%B0%D0%BA%D1%86%D0%B8%D1%98%D0%B0.webm) | Video dùng thuốc thử Fehling trong môi trường kiềm và đun nóng; có chất tạo phức bổ sung, khác việc chỉ trộn hai chất lạnh. |
| KClO₃ + MnO₂ | [KClO₃ + MnO₂](https://www.youtube.com/watch?v=q4rsLo4KJh0) | Nguồn Quyến Vũ Văn giới thiệu thí nghiệm Kali Clorat + Mangan Đioxit. Điều chế O₂ từ KClO₃ khi gia nhiệt; MnO₂ là xúc tác, không phải nguồn sinh oxi độc lập. |
| I₂ + (C₆H₁₀O₅)ₙ | [Iot và tinh bột · phức màu xanh tím](https://commons.wikimedia.org/wiki/File:113._%D0%9B%D1%83%D0%B3%D0%BE%D0%BB%D0%BE%D0%B2%D0%B0_%D1%80%D0%B5%D0%B0%D0%BA%D1%86%D0%B8%D1%98%D0%B0.webm) | Iot tạo phức màu xanh tím với tinh bột phù hợp; không phải mọi polisaccarit đều cho phép thử dương tính. |
| MnO₂ + H₂O₂ | [Phân hủy hiđro peroxit có xúc tác](https://commons.wikimedia.org/wiki/File:Catalytic_decomposition_of_hydrogen_peroxide.webm) | Minh họa sự phân hủy có xúc tác; tốc độ phụ thuộc nồng độ và chất xúc tác. |
| O₂ + S | [Lưu huỳnh cháy trong oxi · ngọn lửa xanh](https://commons.wikimedia.org/wiki/File:104._%D0%93%D0%BE%D1%80%D0%B5%D1%9A%D0%B5_%D0%BD%D0%B0_%D1%81%D1%83%D0%BB%D1%84%D1%83%D1%80_%D0%B2%D0%BE_%D0%BA%D0%B8%D1%81%D0%BB%D0%BE%D1%80%D0%BE%D0%B4.webm) | Lưu huỳnh được mồi cháy trong oxi cho ngọn lửa xanh. SO₂ là khí không màu; phần sương nhìn thấy ở điều kiện riêng không phải màu của khí SO₂ tinh khiết. |
| O₂ + P | [Photpho đỏ cháy trong oxi · khói trắng](https://commons.wikimedia.org/wiki/File:105._%D0%93%D0%BE%D1%80%D0%B5%D1%9A%D0%B5_%D0%BD%D0%B0_%D1%84%D0%BE%D1%81%D1%84%D0%BE%D1%80_%D0%B2%D0%BE_%D0%BA%D0%B8%D1%81%D0%BB%D0%BE%D1%80%D0%BE%D0%B4.webm) | Photpho đỏ đã mồi cháy tạo hạt oxit photpho trắng. Ánh sáng mạnh không đồng nghĩa với một vụ nổ. |
| O₂ + C | [Than chì cháy trong oxi · phát sáng đỏ](https://commons.wikimedia.org/wiki/File:106._%D0%93%D0%BE%D1%80%D0%B5%D1%9A%D0%B5_%D0%BD%D0%B0_%D0%B3%D1%80%D0%B0%D1%84%D0%B8%D1%82_%D0%B2%D0%BE_%D0%BA%D0%B8%D1%81%D0%BB%D0%BE%D1%80%D0%BE%D0%B4.webm) | Than chì được nung đỏ trước khi đưa vào oxi. Quan sát sự phát sáng của chất rắn. |
| O₂ + CH₄ | [CH₄ + O₂](https://www.youtube.com/watch?v=9A9GnJ1EGkM) | Nguồn Ông giáo dạy hóa giới thiệu thí nghiệm Khí Metan + Khí Oxi. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| O₂ + C₂H₂ | [C₂H₂ + O₂](https://www.youtube.com/watch?v=-OciLNOnQBo) | Nguồn THÀ VŨ giới thiệu thí nghiệm Khí Axetilen + Khí Oxi. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| H₂ + Cl₂ | [Cl₂ + H₂](https://www.youtube.com/watch?v=jcdJFA06N9k) | Nguồn WAYS OUT giới thiệu thí nghiệm Khí Clo + Khí Hiđro. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| Na + H₂O | [Natri phản ứng với nước](https://commons.wikimedia.org/wiki/File:Reaction_of_Sodium_and_Water.webm) | Video của NCSSM: natri với nước. Mức độ cháy phụ thuộc lượng chất, bề mặt và điều kiện; không mặc định mọi lần trộn đều nổ. |
| K + H₂O | [Kali phản ứng với nước · ngọn lửa tím](https://commons.wikimedia.org/wiki/File:Potassium_metal_in_water.webm) | Quan sát kali phản ứng mạnh với nước và màu ngọn lửa. Video là một điều kiện thí nghiệm cụ thể. |
| Ba + H₂O | [Ba + H₂O](https://www.youtube.com/watch?v=XoJDksN8SkQ) | Nguồn THẦY NGUYỄN BẢO TOÀN                       giới thiệu thí nghiệm Bari + Nước Cất. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| Ca + H₂O | [Canxi phản ứng với nước ấm](https://commons.wikimedia.org/wiki/File:About_1_gram_of_metallic_calcium_reacts_with_warm_water.webm) | Video dùng nước ấm; tốc độ phụ thuộc nhiệt độ và bề mặt kim loại. |
| H₂O + P₂O₅ | [P₂O₅ + H₂O](https://www.youtube.com/watch?v=50YelwcTqpA) | Nguồn Hóa Học THCS giới thiệu thí nghiệm Điphotpho Pentaoxit + Nước Cất. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| H₂O + CaC₂ | [Canxi cacbua và nước](https://commons.wikimedia.org/wiki/File:Calcium_carbide_and_water.webm) | Quan sát khí và hỗn hợp canxi hiđroxit; không đồng nhất sinh khí với cháy. |
| Cl₂ + KBr | [Cl₂ + KBr](https://www.youtube.com/watch?v=kksVWwZ3Y14) | Nguồn Hóa học ABC giới thiệu thí nghiệm Khí Clo + Kali Bromua. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| Br₂ + C₂H₄ | [Br₂ + C₂H₄ · C₂H₄ + KMnO₄](https://www.youtube.com/watch?v=RkPQS5iELLk) | Nguồn Hóa học ABC giới thiệu thí nghiệm Nước Brom + Khí Etilen, Khí Etilen + Kali Pemanganat. Video gồm nhiều phép thử ethylene; chọn phần Br₂ hoặc KMnO₄ tương ứng. |
| Br₂ + C₂H₂ | [Br₂ + C₂H₂](https://www.youtube.com/watch?v=BAKR3CaOyZ8) | Nguồn Hóa học ABC giới thiệu thí nghiệm Nước Brom + Khí Axetilen. Đối chiếu nồng độ, trạng thái, lượng chất và điều kiện trong video trước khi so sánh hiện tượng với mô phỏng. |
| Br₂ + C₆H₅NH₂ | [C₆H₅NH₂ + Br₂](https://www.youtube.com/watch?v=hgIPu39iSNw) | Nguồn Hóa học ABC giới thiệu thí nghiệm Anilin + Nước Brom. Video gồm nhiều phép thử aniline; xem riêng phần nước bromine. |
| Br₂ + C₆H₅OH | [Br₂ + C₆H₅OH](https://www.youtube.com/watch?v=WPKgvqsXWL8) | Nguồn Hóa học ABC giới thiệu thí nghiệm Nước Brom + Phenol. Video gồm nhiều phép thử phenol; xem riêng phần phenol và Br₂. |

## Gia nhiệt

| Chất | Nguồn video |
|---|---|
| Mg | [Mở nguồn](/experiment-videos/de7d469c640f.webm) |
| AgNO₃ | [Mở nguồn](https://www.youtube.com/watch?v=tDt2e00GBE0) |
| KMnO₄ | [Mở nguồn](https://www.youtube.com/watch?v=1QdJaU46quE) |
| CaCO₃ | [Mở nguồn](/experiment-videos/3d5d797821d4.webm) |
| Cu(OH)₂ | [Mở nguồn](https://www.youtube.com/watch?v=0fNfaRxSm5o) |
| Fe(OH)₃ | **Chưa có video đúng chất** |
| NH₄Cl | [Mở nguồn](https://www.youtube.com/watch?v=Mbm7cJB3PH4) |
| H₂O₂ | **Chưa có video đúng chất** |
| BaCO₃ | **Chưa có video đúng chất** |
| C₂H₅OH | [Mở nguồn](/experiment-videos/4cea497b751e.webm) |
| CuO | **Chưa có video đúng chất** |
| S | [Mở nguồn](/experiment-videos/ce60c65fca4a.webm) |
| P | [Mở nguồn](/experiment-videos/8a4514ed4989.webm) |
| C | [Mở nguồn](/experiment-videos/736a81acbbe8.webm) |
