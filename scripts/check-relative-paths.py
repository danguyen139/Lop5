#!/usr/bin/env python3
"""Verify HTML/CSS/JS/JSON assets use valid relative paths for GitHub Pages (/Lop5/)."""

from __future__ import annotations

import pathlib
import re
import sys

REPO_ROOT = pathlib.Path(__file__).resolve().parent.parent
ALLOWED_EXTERNAL = (
    "https://fonts.googleapis.com",
    "https://fonts.gstatic.com",
    "http://www.w3.org/2000/svg",
)

HTML_ATTR_RE = re.compile(r"""(?:href|src)=["']([^"']+)["']""")
CSS_URL_RE = re.compile(r"""url\(["']?([^"')]+)["']?\)""")
JS_IMPORT_RE = re.compile(r"""^\s*import\s+[^'"]*['"]([^'"]+)['"]""", re.M)
JS_FETCH_RE = re.compile(r"""(?:fetch|fetchJson|dataPath\s*:)\s*\(?\s*['"]([^'"]+)['"]""")
JSON_PATH_RE = re.compile(r"""["']dataPath["']\s*:\s*["']([^"']+)["']""")


def check_target(source: pathlib.Path, target: str, from_root: bool, errors: list[str]) -> None:
    rel_src = source.relative_to(REPO_ROOT).as_posix()
    if not target or target.startswith("#") or target.startswith("data:") or target.startswith(ALLOWED_EXTERNAL):
        return
    if target.startswith("//"):
        errors.append(f"{rel_src}: protocol-relative URL forbidden: {target}")
        return
    if target.startswith("/"):
        errors.append(f"{rel_src}: root-relative path forbidden for /Lop5/: {target}")
        return
    if re.match(r"^(?:file:|https?://(?:localhost|127\.0\.0\.1))", target, re.I):
        errors.append(f"{rel_src}: local absolute URL forbidden: {target}")
        return
    if re.match(r"^https?://", target, re.I):
        errors.append(f"{rel_src}: unallowlisted external URL: {target}")
        return
    clean = target.split("?", 1)[0].split("#", 1)[0]
    base = REPO_ROOT if from_root else source.parent
    resolved = (base / clean).resolve()
    try:
        resolved.relative_to(REPO_ROOT)
    except ValueError:
        errors.append(f"{rel_src}: path escapes repo root: {target}")
        return
    if not resolved.exists():
        errors.append(f"{rel_src}: missing target '{target}'")


def main() -> int:
    errors: list[str] = []
    index_file = REPO_ROOT / "index.html"
    if not index_file.exists():
        print("Missing index.html", file=sys.stderr)
        return 1
    for m in HTML_ATTR_RE.finditer(index_file.read_text(encoding="utf-8")):
        check_target(index_file, m.group(1).strip(), False, errors)

    for css_file in sorted((REPO_ROOT / "css").glob("*.css")):
        for m in CSS_URL_RE.finditer(css_file.read_text(encoding="utf-8")):
            check_target(css_file, m.group(1).strip(), False, errors)

    for js_file in sorted((REPO_ROOT / "js").glob("*.js")):
        text = js_file.read_text(encoding="utf-8")
        for m in JS_IMPORT_RE.finditer(text):
            check_target(js_file, m.group(1).strip(), False, errors)
        for m in JS_FETCH_RE.finditer(text):
            tgt = m.group(1).strip()
            if tgt.startswith(("./", "../", "/")):
                check_target(js_file, tgt, True, errors)

    for json_file in sorted((REPO_ROOT / "data").rglob("*.json")):
        text = json_file.read_text(encoding="utf-8")
        for m in JSON_PATH_RE.finditer(text):
            check_target(json_file, m.group(1).strip(), True, errors)

    if errors:
        print(f"Relative path check FAILED ({len(errors)} errors):")
        print("\n".join(f" - {e}" for e in errors))
        return 1
    print("Relative path check PASSED: 0 errors.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
