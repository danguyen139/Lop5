---
phase: 2
title: "Structured Subject Data, Mindmaps & Question Bank"
status: done
priority: P1
effort: "3h"
dependencies: [1]
---

# Phase 2: Structured Subject Data, Mindmaps & Question Bank

## Goal
Build the strict data validator (`scripts/validate-data.py`) FIRST, create the multi-subject registry and 6-lesson catalog, and author all 6 interactive Mindmaps plus ~102–126 strictly SGK-grounded questions (`mcq`, `fill`, `essay`) in verified 2-lesson batches.

> **Modularity exemption:** The `<= 200 LOC` limit applies to source code (`.js`, `.css`, `.py`, `.mjs`). Content data files (`.json`) and transcripts/docs (`.md`) are exempt.

## Canonical Data Schemas (Locked Across Phases 2–5)

- `data/subjects.json`: array of `{ id, name, shortName, description, icon, color, status: "ready" | "coming-soon", termLabel, dataPath? }`.
- `data/lich-su-dia-li/lessons.json`: array of `{ id: "b01", number: 1, title, shortTitle, group: "dia-li" | "lich-su", pageRange: "5–8", color, summary }`.
- `data/lich-su-dia-li/mindmaps.json`: object mapping `lessonId` -> `{ lessonId, title, color, branches: [Node] }` where `Node = { id, label, keywords?: string[], note?: string, children?: Node[] }`.
- `data/lich-su-dia-li/questions.json`: array of objects with common fields `{ id: "lsdl5-bNN-<type>-XX", lessonId, type: "mcq" | "fill" | "essay", prompt, sgkRef: "Trang <N>", explanation }`:
  - `mcq`: adds `options: [str, str, str, str]`, `answerIndex: 0|1|2|3`.
  - `fill`: adds `acceptedAnswers: string[]`, optional `placeholder?: string`, optional `strictDiacritics?: boolean`.
  - `essay`: adds `modelAnswer: string`, `rubricPoints: [{ text: string, keywords: string[] }]`.

## Files to Create / Modify
- Create: `scripts/validate-data.py` (`<= 200 LOC`)
- Create: `data/subjects.json`
- Create: `data/lich-su-dia-li/lessons.json`
- Create: `data/lich-su-dia-li/mindmaps.json`
- Create: `data/lich-su-dia-li/questions.json`

## Tasks & Steps

### Task 2.1 — Build `scripts/validate-data.py` FIRST
- Goal: Establish automated schema, minimum-count, and 2026 fact-anchor checks before authoring any JSON data.
- Target files and symbols: `scripts/validate-data.py` (functions `load_transcript_pages()`, `validate_subject_bundle()`, `check_sgk_ref()`, `main()`).
- Steps:
  1. Write `scripts/validate-data.py` (`<= 200 LOC`, stdlib Python + `argparse`) accepting optional `--partial` flag.
  2. Read `data/subjects.json` and assert required fields and valid `status` (`ready` | `coming-soon`).
  3. For every `"ready"` subject, load `lessons.json`, `mindmaps.json`, and `questions.json` under `dataPath`:
     - Verify all `question.id` values are globally unique and match `^[a-z0-9]+-b\d{2}-(mcq|fill|essay)-\d{2}$`.
     - Verify `lessonId` references exist in `lessons.json`.
     - Verify `mcq` has exactly 4 non-empty unique `options`, `answerIndex` int in `0..3`, non-empty `explanation`.
     - Verify `fill` has non-empty `acceptedAnswers[]` (all non-empty strings) and non-empty `explanation`.
     - Verify `essay` has non-empty `modelAnswer` and `>= 2` `rubricPoints`, each with non-empty `text` and non-empty `keywords[]`.
     - **2026 Fact-Anchor Check:** Parse every integer page referenced in `sgkRef` (regex `\d+`) and assert it exists as `### [Trang X]` in `data/source/lich-su-dia-li-5-hk1.md`. Reject pre-2026 stale phrases defined in a `BANNED_PRE_2026` tuple derived from Phase 1's transcript (e.g., `"Lũng Cú (Hà Giang)"`, `"tỉnh Hà Giang"` if replaced by Tuyên Quang in the 2026 text — verify exact phrasing against the Phase 1 transcript when writing this tuple!).
     - Without `--partial`: assert every lesson has a mindmap entry with `>= 2` branches AND at least `10` MCQ, `4` Fill, `3` Essay questions.
  4. Print clear summary counts and exit `0` on pass, `1` on any error.
- Success criteria: Validator supports `--help` and `--partial`, enforces all schema & 2026 anchor checks, and stays `<= 200 LOC`.
- Verify: `python scripts/validate-data.py --help && python -c "import pathlib; assert len(pathlib.Path('scripts/validate-data.py').read_text(encoding='utf-8').splitlines())<=200; print('LOC_OK')"` exits 0 and prints `LOC_OK`.

### Task 2.2 — Create `data/subjects.json` and `data/lich-su-dia-li/lessons.json`
- Goal: Define the multi-subject home catalog and all 6 Semester 1 lessons with distinct accessible colors.
- Target files and symbols: `data/subjects.json`, `data/lich-su-dia-li/lessons.json`.
- Steps:
  1. Write `data/subjects.json` with 5 cards:
     - `lich-su-dia-li` (`status: "ready"`, `termLabel: "Ôn tập Cuối kì 1"`, `dataPath: "./data/lich-su-dia-li"`)
     - `khoa-hoc`, `tieng-viet`, `toan`, `tieng-anh` (`status: "coming-soon"`, clear Vietnamese names & icons, no `dataPath` required).
  2. Write `data/lich-su-dia-li/lessons.json` for `b01`, `b03`, `b05`, `b09`, `b10`, `b12` with exact titles copied from `data/source/lich-su-dia-li-5-hk1.md`, `group` (`"dia-li"` for b01, b03; `"lich-su"` for b05, b09, b10, b12), `pageRange`, accessible hex accent color (`>= 4.5:1` with white or dark text), and 1-sentence `summary`.
- Success criteria: Both JSON files parse cleanly and match `lessons.json` titles to the 2026 transcript.
- Verify: `python -c "import json; s=json.load(open('data/subjects.json', encoding='utf-8')); l=json.load(open('data/lich-su-dia-li/lessons.json', encoding='utf-8')); assert any(x['status']=='ready' for x in s); assert [x['id'] for x in l]==['b01','b03','b05','b09','b10','b12']; print('META_OK')"` exits 0 and prints `META_OK`.

### Task 2.3 — Author Batch 1 (Bài 1 & Bài 3) mindmaps and questions
- Goal: Create accurate, exam-focused mindmaps and questions for the two Geography lessons strictly from the 2026 transcript.
- Target files and symbols: `data/lich-su-dia-li/mindmaps.json`, `data/lich-su-dia-li/questions.json`.
- Steps:
  1. Read `## Bài 1` and `## Bài 3` in `data/source/lich-su-dia-li-5-hk1.md`.
  2. Author `b01` and `b03` in `mindmaps.json` (3–5 main branches each, 2–3 child levels, meaningful `keywords[]` per node suitable for cloze "Che từ khóa").
  3. Author `b01` and `b03` in `questions.json`: 10–12 `mcq`, 4–5 `fill` (including explicit valid synonyms in `acceptedAnswers`, e.g., `["Tuyên Quang", "tỉnh Tuyên Quang"]`), and 3–4 `essay` (2–4 concise `rubricPoints` each with single-word or short-phrase Unicode `keywords`). Every question MUST cite exact `sgkRef: "Trang <N>"` from the transcript.
  4. Run `python scripts/validate-data.py --partial`.
- Success criteria: Batch 1 passes strict schema and 2026 anchor checks with zero errors.
- Verify: `python scripts/validate-data.py --partial` exits 0 and prints `PASSED`.

### Task 2.4 — Author Batch 2 (Bài 5 & Bài 9) mindmaps and questions
- Goal: Add accurate mindmaps and questions for Văn Lang / Âu Lạc and Triều Lý strictly from the 2026 transcript.
- Target files and symbols: `data/lich-su-dia-li/mindmaps.json`, `data/lich-su-dia-li/questions.json`.
- Steps:
  1. Read `## Bài 5` and `## Bài 9` in `data/source/lich-su-dia-li-5-hk1.md`.
  2. Add `b05` and `b09` entries to `mindmaps.json`.
  3. Append `b05` and `b09` questions (10–12 `mcq`, 4–5 `fill`, 3–4 `essay` per lesson) to `questions.json`, keeping IDs sequential (`lsdl5-b05-*`, `lsdl5-b09-*`). Mark short/ambiguous fill words (length `<= 3` or tone-sensitive names like `"Lý"`) with `strictDiacritics: true`.
  4. Run `python scripts/validate-data.py --partial`.
- Success criteria: Batches 1 + 2 pass validator with zero errors.
- Verify: `python scripts/validate-data.py --partial` exits 0 and prints `PASSED`.

### Task 2.5 — Author Batch 3 (Bài 10 & Bài 12) and run full strict validation
- Goal: Complete all 6 lessons and pass full non-partial validation.
- Target files and symbols: `data/lich-su-dia-li/mindmaps.json`, `data/lich-su-dia-li/questions.json`.
- Steps:
  1. Read `## Bài 10` and `## Bài 12` in `data/source/lich-su-dia-li-5-hk1.md`.
  2. Add `b10` and `b12` entries to `mindmaps.json`.
  3. Append `b10` and `b12` questions (10–12 `mcq`, 4–5 `fill`, 3–4 `essay` per lesson) to `questions.json`, using exact dates/figures from the transcript (e.g., `1258`, `1285`, `1287–1288`, `1418–1427`, `1428`).
  4. Run full strict `python scripts/validate-data.py` (NO `--partial`).
- Success criteria: All 6 lessons have complete mindmaps and minimum question counts (`>= 60` MCQ, `>= 24` Fill, `>= 18` Essay; total `>= 102`), every `sgkRef` resolves to a `[Trang X]` anchor, and 0 banned pre-2026 phrases exist.
- Verify: `python scripts/validate-data.py` exits 0 and prints `0 errors` plus counts `lessons=6`, `mindmaps=6`, and `total>=102`.

## Verification
- `python scripts/validate-data.py` exits 0 with `0 errors`.
- `scripts/validate-data.py` is `<= 200 LOC`.

## Risk Assessment
- **Risk:** Large JSON edit truncates or introduces syntax error. *Signal:* `json.load` raises `JSONDecodeError`. *Response:* Keep edits scoped to 2-lesson batches and validate immediately after every batch.
- **Risk:** Essay keyword false positives or too-narrow `acceptedAnswers`. *Signal:* Rubric keywords are full sentences instead of 1–3 word key concepts. *Response:* Keep each `rubricPoints[].keywords` entry short and representative of key concepts a Grade 5 student actually writes.

## Failure Protocol
If any Verify step does not meet its stated pass condition, STOP this phase.
Do not improvise a fix, retry blindly, or reason around the failure.
Spawn the `kongming` subagent for next-step counsel and pass:
- the phase and task id,
- what you attempted (the steps you ran),
- the exact command and its full output,
- the pass condition it failed to meet.
Apply kongming's guidance, then re-run the Verify step.
If `kongming` cannot be spawned in this environment, STOP and report the same
failure evidence to the user. Never continue by self-reasoning.
