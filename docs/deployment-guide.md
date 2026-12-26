# Hướng dẫn triển khai (Deployment Guide)

## Thông tin môi trường GitHub Pages

- **Repository:** `https://github.com/danguyen139/Lop5`
- **Nguồn phát hành:** Nhánh `main`, thư mục gốc `/` (Static Hosting, không cần build step).
- **URL phát hành dự kiến:** `https://danguyen139.github.io/Lop5/`

## Ràng buộc bắt buộc cho Project Site (`/Lop5/`)

- File `.nojekyll` phải nằm ở thư mục gốc repo.
- Toàn bộ liên kết nội bộ trong HTML, CSS, JS, JSON phải dùng đường dẫn tương đối `./...` (không bắt đầu bằng `/`).
- **Không bao giờ commit** thư mục `materials/` hay file `*.pdf` (file SGK nặng 130,7 MB vượt giới hạn 100 MB của GitHub).

## Kiểm tra trước khi phát hành

1. Chạy bộ kiểm tra chất lượng tự động:
   - `python scripts/validate-data.py`
   - `python scripts/check-relative-paths.py`
   - `node --test scripts/test-core.mjs`
   - Kiểm tra `git status --porcelain` không chứa `materials/` hay `.pdf`.
2. Chạy server test subpath `python scripts/serve-subpath.py` và mở `http://127.0.0.1:8055/Lop5/` để kiểm tra thực tế trên PC, iPad Air M2 và điện thoại.
3. Đẩy code lên nhánh `main` (ví dụ dùng `/ak-git cp` sau khi xác nhận diff).

## Bật GitHub Pages trên GitHub

1. Mở **Settings → Pages** của repo `danguyen139/Lop5`.
2. Mục **Build and deployment / Source**: chọn **Deploy from a branch**.
3. Chọn nhánh **`main`**, thư mục **`/ (root)`**, nhấn **Save**.
4. Chờ khoảng 1–2 phút và mở `https://danguyen139.github.io/Lop5/` để xác nhận trang hoạt động bình thường.

Xem thêm [README](../README.md) và [Tổng quan sản phẩm](./project-overview-pdr.md).
