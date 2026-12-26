#!/usr/bin/env python3
"""Validate subjects, lessons, mindmaps, questions, and 2026 SGK fact anchors."""

from __future__ import annotations

import argparse
import json
import pathlib
import re
import sys
import unicodedata
from collections import Counter

REPO_ROOT = pathlib.Path(__file__).resolve().parent.parent
TRANSCRIPT_PATH = REPO_ROOT / "data" / "source" / "lich-su-dia-li-5-hk1.md"
ID_RE = re.compile(r"^[a-z0-9]+-b\d{2}-(mcq|fill|essay)-\d{2}$")
SUBJECT_FIELDS = ("id", "name", "shortName", "description", "icon", "color", "termLabel")
BANNED_PRE_2026 = (
    "63 tỉnh", "63 đơn vị", "58 tỉnh", "5 thành phố trực thuộc",
    "hà giang", "bà rịa", "vũng tàu", "kiên giang", "nam định", "hải dương", "thừa thiên huế",
    "huyện lý sơn", "huyện trường sa", "huyện đảo", "huyện đông anh", "huyện gia lâm",
    "huyện thanh trì", "huyện chi lăng", "huyện vụ bản", "thành phố từ sơn", "thành phố chí linh",
)


def norm(text: str) -> str:
    return unicodedata.normalize("NFC", text).casefold().replace("–", "-").replace("—", "-")


def is_text(v: object) -> bool:
    return isinstance(v, str) and bool(v.strip())


def is_text_list(v: object, nonempty: bool = True) -> bool:
    return isinstance(v, list) and (not nonempty or bool(v)) and all(is_text(x) for x in v)


def load_json(path: pathlib.Path) -> object:
    return json.loads(path.read_text(encoding="utf-8"))


def load_transcript_pages(path: pathlib.Path = TRANSCRIPT_PATH) -> dict[str, set[int]]:
    pages: dict[str, set[int]] = {}
    current: str | None = None
    for line in path.read_text(encoding="utf-8").splitlines():
        if m := re.match(r"^## Bài\s+(\d+)\b", line):
            current = f"b{int(m.group(1)):02d}"
            pages.setdefault(current, set())
        elif current and (p := re.match(r"^### \[Trang\s+(\d+)\]", line)):
            pages[current].add(int(p.group(1)))
    return pages


def scan_banned(val: object, label: str, errors: list[str]) -> None:
    if isinstance(val, str):
        n = norm(val)
        errors.extend(f"{label}: banned pre-2026 phrase '{t}'" for t in BANNED_PRE_2026 if t in n)
        if "lưu ý chỉnh lí" in n:
            errors.append(f"{label}: leaked editorial note in content")
    elif isinstance(val, list):
        for i, item in enumerate(val):
            scan_banned(item, f"{label}[{i}]", errors)
    elif isinstance(val, dict):
        for k, v in val.items():
            scan_banned(v, f"{label}.{k}", errors)


def check_sgk_ref(ref: object, lid: str, lesson_pages: dict[str, set[int]], qid: str, errors: list[str]) -> None:
    if not is_text(ref):
        return errors.append(f"{qid}: missing sgkRef")
    nums = [int(x) for x in re.findall(r"\d+", str(ref))]
    if not nums:
        return errors.append(f"{qid}: sgkRef '{ref}' has no page number")
    allowed = lesson_pages.get(lid)
    if allowed is not None:
        errors.extend(f"{qid}: sgkRef page {n} not in {lid} ({sorted(allowed)})" for n in nums if n not in allowed)


def check_mindmap_node(node: object, label: str, errors: list[str]) -> None:
    if not isinstance(node, dict):
        return errors.append(f"{label}: node must be object")
    errors.extend(f"{label}: missing/empty '{k}'" for k in ("id", "label") if not is_text(node.get(k)))
    if node.get("keywords") is not None and not is_text_list(node["keywords"], nonempty=False):
        errors.append(f"{label}: keywords must be non-empty string list")
    children = node.get("children", [])
    if not isinstance(children, list):
        return errors.append(f"{label}: children must be list")
    for i, child in enumerate(children):
        check_mindmap_node(child, f"{label}.children[{i}]", errors)


def validate_question(q: dict, lesson_ids: set[str], seen: set[str], pages: dict[str, set[int]], errors: list[str]) -> None:
    raw_id = q.get("id")
    qid = raw_id if isinstance(raw_id, str) else "<missing-id>"
    if not isinstance(raw_id, str) or not ID_RE.match(raw_id):
        errors.append(f"invalid question id: {qid}")
    elif raw_id in seen:
        errors.append(f"duplicate question id: {qid}")
    else:
        seen.add(raw_id)
    lid = q.get("lessonId")
    if lid not in lesson_ids:
        errors.append(f"{qid}: unknown lessonId '{lid}'")
    errors.extend(f"{qid}: missing/empty '{f}'" for f in ("prompt", "explanation") if not is_text(q.get(f)))
    check_sgk_ref(q.get("sgkRef"), str(lid or ""), pages, qid, errors)
    qtype = q.get("type")
    if qtype == "mcq":
        opts, idx = q.get("options"), q.get("answerIndex")
        if not is_text_list(opts) or len(opts) != 4:
            errors.append(f"{qid}: mcq requires 4 non-empty options")
        elif len({norm(o) for o in opts}) != 4:
            errors.append(f"{qid}: mcq options must be unique")
        if not isinstance(idx, int) or isinstance(idx, bool) or not (0 <= idx <= 3):
            errors.append(f"{qid}: mcq answerIndex must be int 0..3")
    elif qtype == "fill":
        if not is_text_list(q.get("acceptedAnswers")):
            errors.append(f"{qid}: fill requires non-empty acceptedAnswers[]")
    elif qtype == "essay":
        if not is_text(q.get("modelAnswer")):
            errors.append(f"{qid}: essay requires non-empty modelAnswer")
        pts = q.get("rubricPoints")
        if not isinstance(pts, list) or len(pts) < 2:
            errors.append(f"{qid}: essay requires >=2 rubricPoints")
        else:
            for i, pt in enumerate(pts):
                if not isinstance(pt, dict) or not is_text(pt.get("text")):
                    errors.append(f"{qid}: rubricPoints[{i}] missing text")
                if not isinstance(pt, dict) or not is_text_list(pt.get("keywords")):
                    errors.append(f"{qid}: rubricPoints[{i}] requires non-empty keywords[]")
    else:
        errors.append(f"{qid}: unsupported type '{qtype}'")


def validate_bundle(subj: dict, pages: dict[str, set[int]], partial: bool, seen: set[str], errors: list[str]) -> str:
    base = (REPO_ROOT / subj["dataPath"].removeprefix("./")).resolve()
    lessons, mindmaps, questions = load_json(base / "lessons.json"), load_json(base / "mindmaps.json"), load_json(base / "questions.json")
    for name, data in (("lessons", lessons), ("mindmaps", mindmaps), ("questions", questions)):
        scan_banned(data, f"{subj['id']}.{name}", errors)
    lesson_ids = {l["id"] for l in lessons}
    for lid, mm in mindmaps.items():
        if lid not in lesson_ids:
            errors.append(f"mindmaps: unknown lessonId '{lid}'")
        branches = mm.get("branches", []) if isinstance(mm, dict) else []
        if len(branches) < 2:
            errors.append(f"mindmaps.{lid}: requires >=2 branches")
        for i, br in enumerate(branches):
            check_mindmap_node(br, f"mindmaps.{lid}.branches[{i}]", errors)
    counts: Counter[tuple[str, str]] = Counter()
    for q in questions:
        validate_question(q, lesson_ids, seen, pages, errors)
        counts[(q.get("lessonId", ""), q.get("type", ""))] += 1
    if not partial:
        for lid in sorted(lesson_ids):
            if lid not in mindmaps:
                errors.append(f"missing mindmap for {lid}")
            for qt, minimum in (("mcq", 10), ("fill", 4), ("essay", 3)):
                if counts[(lid, qt)] < minimum:
                    errors.append(f"{lid}: {qt} count {counts[(lid, qt)]} < minimum {minimum}")
    return f"{subj['id']}: lessons={len(lessons)}, mindmaps={len(mindmaps)}, total={len(questions)}"


def main() -> int:
    parser = argparse.ArgumentParser(description="Validate Lop5 data files and 2026 SGK anchors.")
    parser.add_argument("--partial", action="store_true", help="Allow incomplete batches during authoring.")
    args = parser.parse_args()
    errors: list[str] = []
    seen: set[str] = set()
    pages = load_transcript_pages() if TRANSCRIPT_PATH.exists() else {}
    subjects = load_json(REPO_ROOT / "data" / "subjects.json")
    if not isinstance(subjects, list) or not subjects:
        errors.append("subjects.json must be a non-empty list")
        subjects = []
    summaries = []
    for i, subj in enumerate(subjects):
        sid = subj.get("id", f"<subject[{i}]>") if isinstance(subj, dict) else f"<subject[{i}]>"
        if not isinstance(subj, dict):
            errors.append(f"{sid}: subject entry must be object")
            continue
        errors.extend(f"{sid}: missing/empty '{f}'" for f in SUBJECT_FIELDS if not is_text(subj.get(f)))
        if subj.get("status") not in ("ready", "coming-soon"):
            errors.append(f"{sid}: invalid status")
        elif subj["status"] == "ready":
            if not is_text(subj.get("dataPath")) or not is_text(subj.get("id")):
                errors.append(f"{sid}: ready subject requires id and dataPath")
            elif subj["id"] == "lich-su-dia-li" and not pages:
                errors.append(f"{sid}: missing transcript anchor file {TRANSCRIPT_PATH}")
            else:
                summaries.append(validate_bundle(subj, pages if subj["id"] == "lich-su-dia-li" else {}, args.partial, seen, errors))
    if errors:
        print(f"VALIDATION FAILED ({len(errors)} errors):")
        print("\n".join(f" - {e}" for e in errors))
        return 1
    print("PASSED — 0 errors | " + "; ".join(summaries))
    return 0


if __name__ == "__main__":
    sys.exit(main())
