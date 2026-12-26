# REVIEW.md — UX/AX Review Checklist

Checklist kiểm tra mỗi khi thay đổi giao diện, dữ liệu hoặc đường dẫn trong dự án **Lop5**.

## 1. Visual & UX Rubric (chụp ảnh ở cả 3 viewport + `320px`)

- **3 viewport bắt buộc:** Desktop `1440×900`, Tablet `768×1024`, Mobile `375×812` (kèm kiểm tra không cuộn ngang tại `320px`).
- **Quy tắc bằng chứng:** Mọi thay đổi UI phải kèm ảnh chụp thực tế trước/sau khi thay đổi; không báo pass nếu chưa mở trình duyệt kiểm tra.
- **Đầu trang (Above the fold):**
  - Desktop `1440×900`: Nhìn thấy ngay nút gốc Mindmap màu chủ đạo ở góc trên trái; ở Trắc nghiệm thấy câu hỏi, 4 đáp án, khung phản hồi và nút `Câu tiếp theo`.
  - Tablet `768×1024`: Đủ 6 bài học trên `.lesson-strip` không bị cắt và không hiện scrollbar ngang.
  - Mobile `375×812`: Header 1 hàng, 3 tab (`Mindmap`, `Trắc nghiệm`, `Tự luận`) nằm gọn không cuộn ngang, nhìn thấy ngay thẻ bài học / câu hỏi đầu tiên.
- **Accessibility:** Có skip-link (`#app`), `aria-labelledby`, `:focus-visible`, `prefers-reduced-motion`, touch target `≥ 44px`, font input `≥ 16px`, không chỉ báo trạng thái bằng màu đơn lẻ.

## 2. AX & Discovery Surfaces

- `index.html` giữ nguyên canonical, Open Graph, `WebApplication` JSON-LD, `<link rel="alternate" type="text/markdown" href="./index.md">` và nội dung fallback HTML tĩnh bên trong `<main id="app">`.
- Các file `robots.txt`, `sitemap.xml`, `index.md`, `llms.txt` đồng bộ với tên miền `https://danguyen139.github.io/Lop5/` và nội dung 6 bài HK1 (hoặc danh sách môn mới khi bổ sung).

## 3. Kiểm tra tự động bắt buộc

- `python scripts/validate-data.py` → `0 errors`
- `python scripts/check-relative-paths.py` → `0 errors`
- `node --check` từng file `js/*.js` → exit `0`
- `node --test scripts/test-core.mjs` → `7/7 pass`
- `node --test scripts/test-effects.mjs` → `1/1 pass`
- Mọi file `.js`, `.css`, `.py`, `.mjs` đều `≤ 200 LOC`
- `git status --porcelain` không chứa `materials/` hoặc `*.pdf`
