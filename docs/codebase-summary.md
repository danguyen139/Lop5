# Bản đồ mã nguồn (Codebase Summary)

## Thư mục gốc & cấu hình

- [index.html](../index.html) — Khung HTML chính, nạp Google Fonts (`Baloo 2`, `Be Vietnam Pro`), stylesheet và ES module `js/main.js`.
- `.nojekyll` — Tắt Jekyll trên GitHub Pages để phục vụ trực tiếp tài nguyên tĩnh.
- `.gitignore` — Bỏ qua `materials/` và `*.pdf` (chứa SGK 130,7 MB và ảnh scan nội bộ).
- [README.md](../README.md) — Hướng dẫn nhanh chạy thử cục bộ và điều hướng tài liệu.

## Giao diện & CSS (`css/`, `assets/`)

- [assets/icons/favicon.svg](../assets/icons/favicon.svg) — Favicon SVG hình quyển sách.
- [css/tokens.css](../css/tokens.css) — Khai báo `@layer` và design tokens (màu, font, radius, shadow, `--tap-min`).
- [css/base.css](../css/base.css) — Reset gọn, typography tiếng Việt, safe-area insets, `:focus-visible`, motion guard.
- [css/layout.css](../css/layout.css) — Header, Subject Picker grid, Stats Bar, nút bấm, thanh tab.
- [css/mindmap.css](../css/mindmap.css) — Cây Mindmap HTML/CSS thuần ngang/dọc, lesson pills (tự wrap `≥ 1024px`), nút **Che từ khóa**.
- [css/quiz.css](../css/quiz.css) — Thẻ Trắc nghiệm, input Điền khuyết, textarea Tự luận, rubric checklist, native `<dialog>`.
- [css/effects.css](../css/effects.css) — Lớp canvas hiệu ứng, nút đổi hiệu ứng, thông báo chuỗi câu đúng.
- [css/cats.css](../css/cats.css) — Màu lông, kích thước và chuyển động của mèo.

## Logic JavaScript (`js/`)

- [js/data-loader.js](../js/data-loader.js) — Tải JSON theo đường dẫn tương đối `./...` có cache an toàn sau `Promise.all`.
- [js/storage-service.js](../js/storage-service.js) — Quản lí `lop5:v1:progress`, `computeStats()`, Reset theo môn, Xuất/Nhập JSON an toàn.
- [js/answer-matcher.js](../js/answer-matcher.js) — Chuẩn hoá tiếng Việt (`NFC`, `oa/oe/uy`, gạch nối, số/ngày), chấm `fill` 2 tầng, regex Unicode tự luận.
- [js/ui-helpers.js](../js/ui-helpers.js) — Thư viện inline SVG icon, helper `el()`, `makeButton()`, `makeSelect()`, `makeFeedbackBox()`.
- [js/home-view.js](../js/home-view.js) — Render header và màn hình chọn môn học.
- [js/stats-bar-view.js](../js/stats-bar-view.js) — Bảng thống kê 4 ô, bộ lọc bài học, nút Sao lưu & Reset.
- [js/mindmap-view.js](../js/mindmap-view.js) — Controller Mindmap (chọn bài, Mở rộng/Thu gọn, Che từ khóa).
- [js/mcq-view.js](../js/mcq-view.js) — Controller Trắc nghiệm (bộ lọc, trộn câu, phản hồi ngay, làm lại).
- [js/fill-question-view.js](../js/fill-question-view.js) — View Điền khuyết ngắn 2 tầng (nhắc hổ phách không tính sai).
- [js/essay-view.js](../js/essay-view.js) — Controller Tự luận kết hợp (`fill` + `essay` checklist từ khoá & tự chấm).
- [js/backup-modal-view.js](../js/backup-modal-view.js) — Native `<dialog>` xác nhận Reset và Sao lưu/Khôi phục JSON.
- [js/main.js](../js/main.js) — Điều phối state, tabs, mount controller một lần và truyền `getProgress()`.
- [js/effects-settings.js](../js/effects-settings.js) — Lựa chọn hiệu ứng (`lop5:v1:effects`, tách khỏi tiến độ) và kiểm tra `prefers-reduced-motion`.
- [js/particle-sprites.js](../js/particle-sprites.js) — Vẽ sẵn hình tuyết, cánh hoa, sao, giấy và chỉnh cỡ canvas.
- [js/ambient-effect.js](../js/ambient-effect.js) — Nền tuyết / hoa đào rơi.
- [js/cat-sprites.js](../js/cat-sprites.js) — Hình SVG các tư thế mèo (đi, ngồi, ngủ, chơi).
- [js/cats-effect.js](../js/cats-effect.js) — Mèo đi lại, nghỉ, phản ứng khi con chạm vào.
- [js/confetti-effect.js](../js/confetti-effect.js) — Pháo giấy khi trả lời đúng.
- [js/answer-effects.js](../js/answer-effects.js) — Phản hồi chuyển động đúng/sai, chuỗi câu đúng, chuyển câu.

## Dữ liệu & Script kiểm tra (`data/`, `scripts/`)

- [data/subjects.json](../data/subjects.json) — Danh mục 5 môn (`lich-su-dia-li` sẵn sàng, 4 môn sắp có).
- `data/lich-su-dia-li/` — `lessons.json` (6 bài), `mindmaps.json` (6 sơ đồ), `questions.json` (124 câu: 80 MCQ, 26 Fill, 18 Essay).
- [data/source/lich-su-dia-li-5-hk1.md](../data/source/lich-su-dia-li-5-hk1.md) — Bản trích xuất kiểm chứng 27 trang SGK 2026.
- [scripts/render-sgk-pages.py](../scripts/render-sgk-pages.py) — Render 27 trang PDF ở `220 DPI` vào `materials/pages/`.
- [scripts/validate-data.py](../scripts/validate-data.py) — Kiểm tra schema, số câu tối thiểu, `sgkRef` theo từng bài và danh sách cụm từ cũ trước 2026.
- [scripts/test-core.mjs](../scripts/test-core.mjs) — Bộ unit test `node:test` cho 3 module cốt lõi.
- [scripts/test-effects.mjs](../scripts/test-effects.mjs) — Unit test chuỗi câu đúng và chế độ hiệu ứng.
- [scripts/check-relative-paths.py](../scripts/check-relative-paths.py) — Chặn đường dẫn tuyệt đối gây lỗi trên `/Lop5/`.
- [scripts/serve-subpath.py](../scripts/serve-subpath.py) — Server test cục bộ gắn đúng mount `/Lop5/` và MIME chuẩn trên Windows.
