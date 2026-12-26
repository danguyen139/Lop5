# Kiến trúc hệ thống (System Architecture)

## Nguyên tắc thiết kế

- **Zero-build Static Web:** `HTML + CSS + Native ES Modules JS + JSON`, không dùng bundler hay thư viện ngoài.
- **Tách biệt dữ liệu & giao diện:** Toàn bộ UI dùng lại cho mọi môn học đăng ký trong `data/subjects.json`.
- **Giới hạn độ dài module:** Mọi file mã nguồn (`.js`, `.css`, `.py`, `.mjs`) duy trì `≤ 200 LOC`. Các file nội dung `.json` và `.md` được miễn trừ.

## Luồng dữ liệu

1. `js/main.js` gọi `loadSubjects()` ([data-loader.js](../js/data-loader.js)) đọc `./data/subjects.json` và vẽ màn hình chọn môn ([home-view.js](../js/home-view.js)).
2. Khi chọn môn có `status: "ready"`, `loadSubjectBundle()` tải song song `lessons.json`, `mindmaps.json`, `questions.json` và chỉ lưu cache khi cả 3 file tải thành công.
3. Tiến độ lưu tại một nguồn sự thật duy nhất trong `localStorage` dưới khoá `lop5:v1:progress`:
   ```json
   {
     "version": 1,
     "answers": {
       "lsdl5-b01-mcq-01": { "status": "correct", "attempts": 2, "updatedAt": 1798268000000 }
     }
   }
   ```
4. Mọi số liệu (`Đã học`, `Đúng`, `Sai`, `Tỷ lệ đúng %`) được tính suy diễn thuần túy bằng `computeStats(questions, progress, filter)` trong [storage-service.js](../js/storage-service.js) — miễn nhiễm với ID cũ/mồ côi và an toàn trước lỗi chia cho 0.
5. `importProgressJson()` kiểm tra schema phiên bản `1`, từ chối khoá nguy hiểm (`__proto__`, `constructor`, `prototype`), và không ghi đè dữ liệu hiện có nếu JSON lỗi.

## Chuẩn hoá chấm tiếng Việt (`js/answer-matcher.js`)

- **Tier 0 (Canonicalize):** chuẩn hoá `NFC`, đổi `\u00A0` thành khoảng trắng, viết thường, gộp dấu gạch nối kèm khoảng trắng (`\s*[-–—]\s*` → `-`), đồng bộ vị trí dấu `oa`/`oe`/`uy` (cũ `hoà/hoá/thuỷ` ↔ mới `hòa/hóa/thủy`), chuẩn hoá ngày Việt Nam (`ngày 02 tháng 09 năm 1945` → `2/9/1945`), bỏ dấu phân cách hàng nghìn mà không làm hỏng số thập phân (`3,5`).
- **Tier 1 (`exact`):** khớp chính xác một mục trong `acceptedAnswers[]` → ghi nhận `correct`.
- **Tier 2 (`missing_diacritics`):** bỏ dấu tiếng Việt (bỏ qua nếu độ dài `≤ 3` hoặc `strictDiacritics: true`) → trả nhắc nhở màu hổ phách, chưa gọi `onAnswer()`.
- **Tự luận (`evaluateEssayKeywords`):** dùng regex ranh giới Unicode `(^|[^\p{L}\p{N}])...(?=$|[^\p{L}\p{N}])` với cờ `/iu` sau khi chuẩn hoá cả bài làm lẫn từ khoá (tránh khớp nhầm `"an"` trong `"bạn"`).

## Cách thêm môn học thứ 2 (ví dụ: `khoa-hoc`)

1. Tạo thư mục `data/khoa-hoc/` gồm `lessons.json`, `mindmaps.json`, `questions.json` đúng schema (ID có tiền tố riêng như `kh5-b01-mcq-01`).
2. Trong `data/subjects.json`, đổi `"status"` của môn `khoa-hoc` từ `"coming-soon"` thành `"ready"` và thêm `"dataPath": "./data/khoa-hoc"`.
3. Chạy `python scripts/validate-data.py` — trình kiểm tra sẽ tự động quét mọi môn `"ready"` theo cùng một schema.

Xem thêm [Bản đồ mã nguồn](./codebase-summary.md).
