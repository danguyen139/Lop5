# UX/AX review: Lop5 — 2026-12-26

## Verdict
Đã hoàn tất tối ưu cả **UX** (hiển thị đầu trang trên Desktop/Tablet/Mobile, loại bỏ thanh cuộn ngang ở tablist & lesson strip tablet, neo nút gốc Mindmap `sticky` trên desktop) lẫn **AX / Discovery** (`robots.txt`, `sitemap.xml`, `llms.txt`, `index.md`, canonical, Open Graph, `WebApplication` JSON-LD, fallback HTML tĩnh và skip-link). Toàn bộ kiểm tra cơ học (`validate-data.py`, `check-relative-paths.py`, `node --check`, `node:test`, `≤ 200 LOC`), kiểm tra 5 endpoint discovery trên `/Lop5/`, và đối chiếu ảnh chụp trước/sau tại `1440×900`, `768×1024`, `375×812` (+ `320×700`) đều đạt.

## Scope and environment
- **URL kiểm thử:** `http://127.0.0.1:8055/Lop5/` (server `scripts/serve-subpath.py` đang chạy nền để người dùng thử trực tiếp).
- **Origin phát hành dự kiến:** `https://danguyen139.github.io/Lop5/`.
- **Quy chuẩn áp dụng:** `ak-enhance-ux-ax`, `ak-ui-ux-pro-max`, và **Modern Web Guidance**.
- **Commit gốc:** `5a0a99a` (các thay đổi UX/AX mới chưa commit).

## Baseline vs After Evidence

| Màn hình / Viewport | Trước tối ưu (Baseline) | Sau tối ưu (After) | Kết quả |
|---|---|---|---|
| **Desktop `1440×900` — Mindmap** | Nút gốc màu đỏ bị căn giữa dọc (~1400px), cột trái trống trắng ở đầu trang | Nút gốc `position: sticky` bám góc trên trái (`y=568.92`), hiện trọn trên khung `900px` | **PASS** |
| **Desktop `1440×900` — Trắc nghiệm** | Cao `1029.6px`, nút `Câu tiếp theo` bị đẩy xuống dưới nếp gấp `900px` | Thẻ gọn, toàn bộ câu hỏi + 4 đáp án + phản hồi + nút `Câu tiếp theo` (`bottom=865.72px`) hiện trọn trên `900px` | **PASS** |
| **Tablet `768×1024` — Mindmap** | Thanh 6 bài cuộn ngang có scrollbar, chấm tím `Bài 9` bị cắt ở mép phải | Wrap gọn 3 hàng từ `min-width: 720px`, **0** scrollbar ngang, không cắt | **PASS** |
| **Mobile `375×812` — Mindmap** | Header 2 hàng, stats 2×2 cao, 2 scrollbar chồng nhau (`Tự luận` khuất), 0 node Mindmap hiện đầu trang | Header 1 hàng, stats 1 hàng 4 cột, 3 tab (`Mindmap`, `Trắc nghiệm`, `Tự luận`) vừa 1 hàng **0** scrollbar, nút gốc đỏ + nhánh 1 + nhánh con hiện rõ trên `812px` | **PASS** |
| **Mobile `375×812` — Trắc nghiệm** | Bộ lọc xếp dọc khiến chỉ lộ `~11px` đầu thẻ câu hỏi | Bộ lọc 2 cột gọn, câu hỏi + đáp án A–C (và nửa D) hiện rõ trên `812px` | **PASS** |
| **Reflow `320×700`** | Chưa đo | `html/body/main = 305px`, **0** cuộn ngang trang trên cả Mindmap & Trắc nghiệm | **PASS** |
| **Discovery scan** | `/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/index.md` trả `404` | Cả 5 URL dưới `/Lop5/` trả HTTP `200` đúng MIME (`text/html`, `text/plain`, `text/xml`, `text/markdown`) | **PASS** |

## Scores (0–3)

| Area | Before | After | Evidence |
|---|---:|---:|---|
| First impression | 1 | 3 | Mobile thấy ngay bài học/câu hỏi đầu; desktop thấy ngay nút gốc Mindmap & nút `Câu tiếp theo` |
| Brand recall | 2 | 3 | Thẻ chọn môn hiển thị tiến độ thật (`Đã học 1 câu • Bấm để tiếp tục`), 6 màu bài học đồng bộ |
| Clarity and hierarchy | 2 | 3 | 3 tab vừa 1 hàng ở `375px`, 6 pill không cắt ở `768px`, 1 CTA chính nổi bật mỗi màn hình |
| Responsive | 1 | 3 | Đạt trọn `1440×900`, `768×1024`, `375×812` và `320×700` với `0` overflow |
| Accessibility | 2 | 3 | Đã thêm skip-link `#app`, `main[tabindex="-1"]`, `aria-label="Sơ đồ Mindmap"`, giữ `:focus-visible` & `>= 44px` |
| Knowledge & AX | 0 | 2 | Có fallback HTML tĩnh, canonical, OG, `WebApplication` JSON-LD, `robots.txt`, `sitemap.xml`, `llms.txt`, `index.md` |

## Proposals Implemented

- **P1 (Must) — Mobile single-row tabs & compact above-the-fold chrome:** `css/layout.css`, `css/quiz.css`, `js/main.js`, `js/stats-bar-view.js`, `js/mindmap-view.js`.
- **P2 (Must) — Sticky top-aligned Mindmap root on desktop/landscape:** `css/mindmap.css`.
- **P3 (Should) — Wrap 6 lesson pills from `720px` (fixes `768×1024` clipping):** `css/mindmap.css`.
- **P4 (Should) — Live progress badge on Subject Picker + skip-link & tight MCQ fold:** `js/home-view.js`, `css/base.css`, `css/quiz.css`.
- **P5 (Must — AX) — Discovery surfaces & static pre-JS fallback:** `index.html`, `robots.txt`, `sitemap.xml`, `index.md`, `llms.txt`, `scripts/check-relative-paths.py`.
- **P6 (Should — Docs) — Project design/review contracts:** `DESIGN.md`, `REVIEW.md`, `AGENTS.md`.

## DONE contract

1. [x] Mọi hạng mục Must/Should đều hoàn thành và đạt kiểm tra thực tế.
2. [x] 5 discovery URL (`/` , `robots.txt`, `sitemap.xml`, `llms.txt`, `index.md`) trả HTTP `200` tại `/Lop5/`. *(Lưu ý: `check-discovery-surfaces.mjs` mặc định kiểm ở root `/` nên trả 404 khi server cố tình chỉ mount `/Lop5/` — sẽ chạy lại trên URL thật `https://danguyen139.github.io/Lop5/` sau khi publish.)*
3. [x] Ảnh chụp sau tối ưu tại `1440×900`, `768×1024`, `375×812` (+ `320×700`) không tràn ngang, không cắt chữ/đè phần tử.
4. [x] Không tiêu chí nào tụt điểm; mọi tiêu chí `< 2` trước đó đều lên `≥ 2`.
5. [x] Skip-link, ARIA tabs, `:focus-visible` và `prefers-reduced-motion` được bảo toàn.
6. [x] `validate-data.py`, `check-relative-paths.py`, per-file `node --check`, `node:test` (6/6), `ALL_LOC_OK 22`, `GIT_CLEAN_OK` đều pass.
7. [x] Đã tạo `DESIGN.md`, `REVIEW.md`, `AGENTS.md`.
8. [ ] Server cục bộ `task-407` (`127.0.0.1:8055`) **cố tình giữ chạy** vì người dùng đang mở thử — sẽ tắt khi người dùng báo xong.

## Unresolved questions
- Khi push lên GitHub, bạn muốn giữ hay gỡ `data/source/lich-su-dia-li-5-hk1.md` khỏi repo public?
- Có muốn tạo thêm ảnh social card `1200×630` (`og:image`) cho trang chia sẻ Facebook/Zalo không?
