#!/usr/bin/env python3
"""Render the 27 Semester 1 lesson pages from the 2026 Grade 5 SGK PDF at 220 DPI."""

from __future__ import annotations

import pathlib
import sys

import fitz  # PyMuPDF

REPO_ROOT = pathlib.Path(__file__).resolve().parent.parent
PDF_PATH = REPO_ROOT / "materials" / "sgk-lich-su-va-dia-li-5-2026.pdf"
OUT_DIR = REPO_ROOT / "materials" / "pages"
BOOK_PAGE_OFFSET = 3  # Verified from TOC: book p.5 = PDF page 8 (1-indexed)
DPI = 220

LESSON_PAGES: dict[int, list[int]] = {
    1: [5, 6, 7, 8],
    3: [16, 17, 18, 19],
    5: [25, 26, 27, 28],
    9: [40, 41, 42, 43],
    10: [44, 45, 46, 47, 48, 49],
    12: [51, 52, 53, 54, 55],
}


def render_pages(pdf_path: pathlib.Path = PDF_PATH, out_dir: pathlib.Path = OUT_DIR) -> int:
    if not pdf_path.exists():
        raise FileNotFoundError(f"Missing PDF: {pdf_path}")
    out_dir.mkdir(parents=True, exist_ok=True)
    doc = fitz.open(pdf_path)
    rendered = 0
    for lesson_num, book_pages in LESSON_PAGES.items():
        for book_page in book_pages:
            pdf_index = book_page + BOOK_PAGE_OFFSET - 1
            if not (0 <= pdf_index < len(doc)):
                raise IndexError(f"Book page {book_page} -> PDF index {pdf_index} out of range")
            pix = doc[pdf_index].get_pixmap(dpi=DPI)
            target = out_dir / f"bai-{lesson_num:02d}-trang-{book_page:02d}.png"
            pix.save(target)
            rendered += 1
    doc.close()
    print(f"Rendered {rendered} pages at {DPI} DPI into {out_dir}")
    return rendered


if __name__ == "__main__":
    try:
        render_pages()
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        sys.exit(1)
