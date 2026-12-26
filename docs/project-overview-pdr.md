# Tổng quan sản phẩm (Project Overview & PDR)

## Mục tiêu

**Lop5** là ứng dụng web ôn thi Học kì 1 cá nhân cho học sinh lớp 5 (không backend, không build step), tương đồng kiến trúc với các dự án học tập gia đình (`AV3`, `Toan`). Ứng dụng hỗ trợ **nhiều môn học** qua màn hình chọn môn, hoàn thiện trước môn **Lịch sử và Địa lí** (các môn *Khoa học, Tiếng Việt, Toán, Tiếng Anh* hiển thị trạng thái "Sắp có").

## Nguồn dữ liệu SGK 2026

- **Tài liệu gốc (nội bộ, gitignored):** `materials/sgk-lich-su-va-dia-li-5-2026.pdf` (130,7 MB, 124 trang ảnh scan) — *Lịch sử và Địa lí 5, Kết nối tri thức với cuộc sống*, tái bản lần thứ hai có chỉnh lí, bổ sung (thẩm định theo QĐ 466/QĐ-BGDĐT ngày 02/03/2026).
- **Bản trích xuất kiểm chứng:** [lich-su-dia-li-5-hk1.md](../data/source/lich-su-dia-li-5-hk1.md) — 27 trang sách in của 6 bài (số trang PDF = số trang sách + 3).
- **Phạm vi 6 bài HK1:**
  - Bài 1 (tr.5–8): Vị trí địa lí, lãnh thổ, đơn vị hành chính, Quốc kì, Quốc huy, Quốc ca
  - Bài 3 (tr.16–19): Biển, đảo Việt Nam
  - Bài 5 (tr.25–28): Nhà nước Văn Lang, Nhà nước Âu Lạc
  - Bài 9 (tr.40–43): Triều Lý và việc định đô ở Thăng Long
  - Bài 10 (tr.44–49): Triều Trần xây dựng đất nước và kháng chiến chống quân Mông – Nguyên xâm lược
  - Bài 12 (tr.51–55): Khởi nghĩa Lam Sơn và Triều Hậu Lê
- **Cập nhật quan trọng bản 2026:** 34 đơn vị hành chính cấp tỉnh (6 thành phố: Hà Nội, Hải Phòng, Huế, Đà Nẵng, TP. Hồ Chí Minh, Cần Thơ; 28 tỉnh); Cột cờ Lũng Cú thuộc tỉnh Tuyên Quang; đảo Côn Sơn thuộc TP. Hồ Chí Minh; đảo Phú Quốc thuộc tỉnh An Giang; đặc khu Lý Sơn (Quảng Ngãi), đặc khu Trường Sa (Khánh Hoà); Cổ Loa (xã Đông Anh, Hà Nội), Từ Sơn (phường Từ Sơn, Bắc Ninh), Thổ Lỗi (xã Gia Lâm, Hà Nội); phủ Thiên Trường & Cao Hương (Ninh Bình); Thanh Đàm (phường Thanh Liệt, Hà Nội); Chí Linh (TP. Hải Phòng); Hội nghị Bình Than (Bắc Ninh); ải Chi Lăng (xã Chi Lăng, Lạng Sơn).

## Quy tắc nghiệp vụ đã khoá

1. **Mindmap tương tác:** Cây ngang trên PC & iPad Air M2 ngang, tự chuyển sang cây dọc trên iPad dọc & điện thoại; có nút Mở rộng/Thu gọn và chế độ **Che từ khóa ôn nhanh** (chạm để mở/ẩn).
2. **Trắc nghiệm (MCQ):** 80 câu (13–14 câu/bài). Chọn đáp án (đúng hoặc sai) sẽ hiện ngay đáp án đúng và giải thích ngắn kèm `sgkRef`; cho phép làm lại.
3. **Tự luận kết hợp:**
   - *Điền khuyết ngắn (`fill`, 26 câu):* Chuẩn hoá 2 tầng không dùng Levenshtein. Gõ thiếu dấu tiếng Việt (với đáp án > 3 kí tự và không bật `strictDiacritics`) sẽ hiện nhắc nhở màu hổ phách cho gõ lại (**chưa tính sai**).
   - *Tự luận trình bày (`essay`, 18 câu):* Ô gõ không bắt buộc (hỗ trợ trả lời miệng/viết giấy). Bấm xem đáp án mẫu & checklist ý chính **chưa ghi nhận điểm**; chỉ khi bấm *Đúng / Đủ ý* hoặc *Chưa đúng / Cần ôn lại* mới cập nhật thống kê.
4. **Thống kê Mastery (`lop5:v1:progress`):** Chỉ lưu trạng thái mới nhất cho từng câu hỏi (`Đúng + Sai = Đã học ≤ Tổng số câu`). Tỷ lệ hiển thị `—` khi chưa học câu nào. Hỗ trợ Reset theo môn (có `<dialog>` xác nhận) và Xuất/Nhập JSON sao lưu.

## Non-goals (Ngoài phạm vi đợt 1)

- Không xây dựng tài khoản đăng nhập, backend, đồng bộ cloud hoặc PWA Service Worker.
- Không thêm đồng hồ đếm ngược, chuỗi streak, hiệu ứng âm thanh, chế độ tối hoặc thư viện JS ngoài.
- Chưa biên soạn câu hỏi cho các bài ngoài 6 bài HK1 trong ảnh ôn tập.

Xem thêm [Kiến trúc hệ thống](./system-architecture.md) và [README](../README.md).
