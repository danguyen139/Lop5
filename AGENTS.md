# AGENTS.md — Quy tắc làm việc cho AI Agent (Lop5)

- **Đọc [DESIGN.md](./DESIGN.md) trước mọi thay đổi UI/UX** và đối chiếu [REVIEW.md](./REVIEW.md) trước khi báo hoàn thành.
- **Giữ kiến trúc zero-build tĩnh cho GitHub Pages `/Lop5/`:** Không thêm bundler, framework hay Service Worker trừ khi người dùng yêu cầu. Mọi đường dẫn HTML/CSS/JS/JSON (trừ `<link rel="canonical">`) phải dùng đường dẫn tương đối `./...`.
- **Giới hạn độ dài file code:** Mọi file `.js`, `.css`, `.py`, `.mjs` giữ `≤ 200 LOC` (`.json`, `.md` miễn trừ). Tách module theo trách nhiệm thực thay vì nén dòng.
- **Bảo toàn dữ liệu & bất biến sản phẩm:**
  - Tuyệt đối không commit `materials/` hoặc `*.pdf` (SGK 130,7 MB bản 2026).
  - Mọi câu hỏi/mindmap môn Lịch sử và Địa lí phải bám sát bản SGK 2026 (`QĐ 466/QĐ-BGDĐT 02/03/2026`) và vượt qua `python scripts/validate-data.py`.
  - Giữ nguyên mô hình thống kê Mastery (`lop5:v1:progress`, `Đúng + Sai = Đã học ≤ Tổng câu`), chấm điền khuyết 2 tầng (`missing_diacritics` không tính sai), và tự luận xem đáp án mẫu không tự ghi nhận điểm.
- **Đồng bộ discovery surfaces:** Khi thêm môn học, bài học hoặc trang mới, cập nhật đồng thời `index.html` (fallback tĩnh + JSON-LD), `index.md`, `llms.txt` và `sitemap.xml`.
- **Kiểm tra bắt buộc sau chỉnh sửa:** Chạy `validate-data.py`, `check-relative-paths.py`, `node --check` từng file `js/*.js`, `node --test scripts/test-core.mjs`, kiểm tra `≤ 200 LOC`, và xác minh giao diện ở `1440×900`, `768×1024`, `375×812` trên `http://127.0.0.1:8055/Lop5/` (qua `scripts/serve-subpath.py`).
