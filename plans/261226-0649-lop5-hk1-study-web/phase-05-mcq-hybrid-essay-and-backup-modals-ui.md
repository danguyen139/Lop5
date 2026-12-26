---
phase: 5
title: "Trắc nghiệm, Tự luận (Hybrid), Reset & Backup/Restore UI"
status: done
priority: P1
effort: "2.5h"
dependencies: [4]
---

# Phase 5: Trắc nghiệm, Tự luận (Hybrid), Reset & Backup/Restore UI

## Goal
Complete all interactive learning and progress-management flows: **Trắc nghiệm (MCQ)** with immediate feedback, **Tự luận (Hybrid Fill + Essay)** with 2-tier Vietnamese grading and Unicode keyword highlighting, native `<dialog>` **Reset** & **Backup/Restore** modals, and end-to-end verification across PC, iPad Air M2 (landscape & portrait), and mobile.

## Files to Create / Modify
- Create: `css/quiz.css` (`<= 200 LOC`)
- Create: `js/mcq-view.js` (`<= 200 LOC`)
- Create: `js/essay-view.js` (`<= 200 LOC`)
- Create: `js/backup-modal-view.js` (`<= 200 LOC`)
- Modify: `index.html` (link `./css/quiz.css`)
- Modify: `js/main.js` (wire MCQ, Essay, Reset `<dialog>`, Backup `<dialog>`, live stats refresh)

## Tasks & Steps

### Task 5.1 — Create `css/quiz.css` and link it in `index.html`
- Goal: Style MCQ options, Fill input & amber nudge banner, Essay textarea + model answer + rubric checklist, and native `<dialog>` modals for comfortable touch use.
- Target files and symbols: `css/quiz.css`, `index.html`.
- Steps:
  1. Add `<link rel="stylesheet" href="./css/quiz.css">` to `index.html`.
  2. Style `.quiz-card`, `.filter-bar`, `.option-btn` (`min-block-size: 48px`, `gap: 12px`, `touch-action: manipulation`, states `.is-correct`, `.is-wrong` combining color + border + SVG icon).
  3. Style `.fill-input` and `.essay-textarea` with `font-size: 1rem` (prevents iOS Safari auto-zoom on focus), `.feedback-box` variants (`correct`, `wrong`, `amber-nudge`), `.rubric-list` checklist items (`.is-hit` green checkmark highlight), and `.self-grade-row` (`Đúng / Đủ ý` vs `Chưa đúng / Cần ôn lại`, both `min-block-size: 48px`).
  4. Style native `<dialog class="app-dialog">` with `::backdrop`, max-width `28rem`, clean mobile padding, and focus-visible rings.
- Success criteria: All touch targets `>= 44px` (`>= 48px` for primary answers), input font `>= 1rem`, `css/quiz.css <= 200 LOC`.
- Verify: `no verification needed` (covered in Task 5.5).

### Task 5.2 — Create `js/mcq-view.js`
- Goal: Deliver full MCQ practice with lesson/status filters, shuffle, immediate answer + short SGK explanation, retry, and live stats callback.
- Target files and symbols: `js/mcq-view.js` (export `renderMcqView(container, { lessons, questions, progress, initialLessonId, onAnswer })`).
- Steps:
  1. Filter `questions` to `type === 'mcq'`. Provide compact filter controls: Lesson (`Tất cả 6 bài` or specific lesson), Status (`Tất cả` / `Chưa học` / `Làm sai`), and Shuffle button (`Trộn câu`).
  2. Render progress pill (`Câu i/N`), lesson badge, `sgkRef` tag, and current question prompt + 4 `<button type="button" class="option-btn">` options (`A/B/C/D`).
  3. On option click:
     - Immediately highlight the chosen option (green + check icon if right; red + X icon if wrong AND highlight correct option in green).
     - Show `.feedback-box` with short `explanation` and `sgkRef`.
     - Call `onAnswer(question.id, isCorrect ? 'correct' : 'wrong')` so `storage-service.js` persists latest status and `stats-bar-view.js` updates immediately.
  4. Provide **"Làm lại câu này"** (clears locked state to try again), **"Câu trước"** / **"Câu tiếp theo"**, and friendly empty-state message when a status filter (e.g., `Làm sai`) returns 0 questions.
- Success criteria: Immediate feedback works on right and wrong answers; retries update mastery stats cleanly without inflating `Đã học`; `<= 200 LOC`.
- Verify: `no verification needed` (covered in Task 5.5).

### Task 5.3 — Create `js/essay-view.js`
- Goal: Deliver hybrid Written practice combining auto-graded `fill` (2-tier Vietnamese matcher) and self-graded `essay` (model answer + Unicode keyword rubric checklist).
- Target files and symbols: `js/essay-view.js` (export `renderEssayView(container, { lessons, questions, progress, initialLessonId, onAnswer })`).
- Steps:
  1. Import `gradeFillAnswer` and `evaluateEssayKeywords` from `./answer-matcher.js`.
  2. Filter `questions` to `type === 'fill' || type === 'essay'`. Provide Lesson filter and Sub-type filter (`Tất cả` / `Điền khuyết` / `Tự luận`).
  3. For **`fill`** questions:
     - Render `<input type="text" class="fill-input">` (with `placeholder` if defined, `autocomplete="off"`) and **"Kiểm tra"** button (also submits on `Enter`).
     - `'exact'`: call `onAnswer(q.id, 'correct')`, show green feedback + explanation + `sgkRef`.
     - `'missing_diacritics'`: show amber nudge *"Gần đúng rồi! Con kiểm tra lại dấu tiếng Việt và thử gõ lại nhé."*, keep input editable, and **DO NOT** call `onAnswer()` yet!
     - `'wrong'`: call `onAnswer(q.id, 'wrong')`, show red feedback + canonical `q.acceptedAnswers[0]` + explanation + `sgkRef`.
     - Provide **"Làm lại câu này"** button.
  4. For **`essay`** questions:
     - Render optional `<textarea class="essay-textarea">` (with note *"Có thể gõ hoặc trả lời miệng/viết giấy"*).
     - Render **"Xem đáp án mẫu & ý chính"** button. Clicking it reveals `q.modelAnswer` and `evaluateEssayKeywords(textarea.value, q.rubricPoints)` checklist (highlighting matched keywords/ideas live) — **WITHOUT calling `onAnswer()`**!
     - Inside the revealed panel, show two explicit buttons: **"Đúng / Đủ ý"** (`onAnswer(q.id, 'correct')`) and **"Chưa đúng / Cần ôn lại"** (`onAnswer(q.id, 'wrong')`). Clicking the opposite button flips the latest status immediately.
- Success criteria: Exact 2-tier Fill semantics and non-auto-counting Essay reveal semantics implemented; `<= 200 LOC`.
- Verify: `no verification needed` (covered in Task 5.5).

### Task 5.4 — Create `js/backup-modal-view.js` and wire all controls in `js/main.js`
- Goal: Implement subject-scoped Reset confirmation `<dialog>` and validated JSON Export/Import Backup `<dialog>`, then connect MCQ and Essay tabs into `js/main.js`.
- Target files and symbols: `js/backup-modal-view.js` (exports `openResetDialog`, `openBackupDialog`), `js/main.js`.
- Steps:
  1. `openResetDialog({ subjectName, onConfirm })`: opens native `<dialog>` via `.showModal()` naming the subject clearly (e.g., *"Xóa toàn bộ tiến độ môn Lịch sử và Địa lí?"*), with Cancel and Confirm buttons. Never uses `window.confirm()`.
  2. `openBackupDialog({ progress, onImport })`: opens native `<dialog>` with:
     - Export: **"Sao chép mã sao lưu"** (`navigator.clipboard.writeText`) + **"Tải file .json"** (`Blob` download `lop5-progress-backup.json`).
     - Import: `<textarea>` paste box + `<input type="file" accept=".json,application/json">` + **"Khôi phục tiến độ"** button. Calls `onImport(text)` which runs `importProgressJson()` inside `try/catch`; invalid JSON displays inline error message without wiping current progress.
  3. Wire `renderMcqView`, `renderEssayView`, `openResetDialog`, and `openBackupDialog` into `js/main.js`. Ensure every `onAnswer` updates `progress`, calls `renderStatsBar(...)` immediately, and keeps active tab state intact.
- Success criteria: Full app works end-to-end across all 3 tabs, Reset, and Backup/Restore; all JS/CSS files `<= 200 LOC`.
- Verify: `node --check js/*.js && python scripts/check-relative-paths.py && python -c "import pathlib, glob; files=sorted(glob.glob('js/*.js')+glob.glob('css/*.css')+glob.glob('scripts/*.py')+glob.glob('scripts/*.mjs')); bad=[(f,len(pathlib.Path(f).read_text(encoding='utf-8').splitlines())) for f in files if len(pathlib.Path(f).read_text(encoding='utf-8').splitlines())>200]; assert not bad, bad; print('ALL_LOC_OK', len(files))"` exits 0 and prints `ALL_LOC_OK`.

### Task 5.5 — End-to-end verification across 4 viewports on `/Lop5/`
- Goal: Verify functional flows, console cleanliness, HTTP 200s, and zero horizontal page overflow on PC, iPad Air M2 landscape/portrait, and mobile.
- Target files and symbols: running app at `http://127.0.0.1:8055/Lop5/` (via `scripts/serve-subpath.py`).
- Steps:
  1. Start `python scripts/serve-subpath.py` temporarily (track PID and stop it after verification!).
  2. Inspect the live app at `http://127.0.0.1:8055/Lop5/` (using browser subagent or Playwright if available; otherwise report clearly if browser tooling is unavailable) across 4 viewports:
     - PC: `1280×800` (Mindmap horizontal tree visible)
     - iPad Air M2 landscape: `1180×820` (Mindmap horizontal tree visible)
     - iPad Air M2 portrait: `820×1180` (Mindmap vertical tree visible)
     - Mobile: `390×844` (Mindmap vertical tree, zero page overflow `scrollWidth <= clientWidth`)
  3. Exercise all core flows:
     - Pick `Lịch sử và Địa lí`.
     - Mindmap: switch lessons, toggle Collapse All / Expand All, enable **Che từ khóa**, tap to reveal one keyword.
     - MCQ: answer 1 wrong (immediate correct answer + explanation shown; `Đã học 1`, `Sai 1`, `Tỷ lệ 0%`), retry same question right (`Đã học 1`, `Đúng 1`, `Sai 0`, `Tỷ lệ 100%`).
     - Fill: enter diacritic-free answer (amber prompt appears, `Đã học` unchanged!), re-submit with proper diacritics (`Đúng` increments).
     - Essay: reveal model answer (`Đã học` unchanged!), click `Chưa đúng / Cần ôn lại` (`Sai +1`), toggle to `Đúng / Đủ ý` (`Đúng +1, Sai -1`).
     - Reload page -> confirm stats persisted from `localStorage`.
     - Open Backup dialog -> export JSON; test invalid JSON shows error without wiping stats; open Reset dialog -> confirm resets subject stats to `0/Y`.
  4. Stop `serve-subpath.py` cleanly.
- Success criteria: 0 JS console errors, 0 HTTP 404s, 0 horizontal page overflow on all 4 viewports, and all functional flows behave exactly as specified.
- Verify: Stop background server AND confirm port `8055` is closed (plus record exact pass/fail results for each of the 4 viewports and 7 interactive flows).

## Verification
- Task 5.4 syntax, relative-path, and `<= 200 LOC` checks exit 0.
- Task 5.5 live `/Lop5/` verification passes on PC (`1280×800`), iPad Air M2 landscape (`1180×820`), iPad Air M2 portrait (`820×1180`), and mobile (`390×844`).

## Risk Assessment
- **Risk:** iPad Safari auto-zooms page on Fill/Essay input focus. *Signal:* Viewport zooms when tapping `.fill-input`. *Response:* Confirm computed `font-size >= 16px` (`1rem`) on all `<input>`, `<textarea>`, and `<select>`.
- **Risk:** Clipboard API fails on non-HTTPS local preview. *Signal:* `navigator.clipboard` rejected in `backup-modal-view.js`. *Response:* Wrap in `try/catch` and fallback to selecting the export `<textarea>` / downloading the `.json` file.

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
