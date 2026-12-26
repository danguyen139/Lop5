---
phase: 3
title: "Core Engine, Progress Storage & Answer Matcher"
status: done
priority: P1
effort: "2h"
dependencies: [2]
---

# Phase 3: Core Engine, Progress Storage & Answer Matcher

## Goal
Implement the pure, DOM-free core ES modules (`data-loader.js`, `storage-service.js`, `answer-matcher.js`) enforcing the Mastery stats invariant, subject-scoped Reset, validated Backup/Restore, and deterministic 2-tier Vietnamese grading, all verified by `node:test`.

## Files to Create / Modify
- Create: `js/data-loader.js` (`<= 200 LOC`)
- Create: `js/storage-service.js` (`<= 200 LOC`)
- Create: `js/answer-matcher.js` (`<= 200 LOC`)
- Create: `scripts/test-core.mjs` (`<= 200 LOC`)

## Tasks & Steps

### Task 3.1 — Create `js/data-loader.js`
- Goal: Load `subjects.json` and any `"ready"` subject's data bundle over relative `./...` paths with in-memory caching.
- Target files and symbols: `js/data-loader.js` (exports `loadSubjects`, `loadSubjectBundle`, `clearDataCache`).
- Steps:
  1. Fetch `./data/subjects.json` in `loadSubjects()` (relative path, no leading `/`). Cache result in module-level variable.
  2. In `loadSubjectBundle(subject)`, validate `subject?.status === 'ready'` and `subject?.dataPath`, fetch `${base}/lessons.json`, `${base}/mindmaps.json`, `${base}/questions.json` in parallel via `Promise.all`, verify `res.ok` on each, cache by `subject.id`, and return `{ subject, lessons, mindmaps, questions }`.
  3. Throw descriptive Vietnamese Error messages on network/HTTP failure.
- Success criteria: Clean ES module with zero DOM references, zero leading-slash paths, and `<= 200 LOC`.
- Verify: `no verification needed` (covered in Task 3.5).

### Task 3.2 — Create `js/storage-service.js`
- Goal: Provide the single source of truth for progress persistence, derived stats, subject-scoped Reset, and validated Backup/Restore JSON.
- Target files and symbols: `js/storage-service.js` (exports `STORAGE_KEY`, `SCHEMA_VERSION`, `createEmptyProgress`, `loadProgress`, `saveProgress`, `recordAnswer`, `computeStats`, `resetSubjectProgress`, `exportProgressJson`, `importProgressJson`).
- Steps:
  1. Set `STORAGE_KEY = 'lop5:v1:progress'`, `SCHEMA_VERSION = 1`. Canonical shape: `{ version: 1, answers: { [questionId]: { status: 'correct' | 'wrong', attempts: number, updatedAt: number } } }`.
  2. `loadProgress(storage = globalThis.localStorage)`: parse JSON safely; if missing, corrupt, or wrong `version`, return `createEmptyProgress()` without throwing. Validate each entry has `status` in `['correct', 'wrong']`.
  3. `recordAnswer(progress, questionId, status, storage = globalThis.localStorage)`: validate `status` (`'correct'` or `'wrong'`), return new/updated progress object incrementing `attempts` (even if status stays the same), refreshing `updatedAt = Date.now()`, and persisting via `saveProgress`.
  4. `computeStats(questions, progress, filter = {})`: filter `questions` by optional `lessonId` and `type`. Iterate ONLY over the filtered `questions` array (orphan-ID immunity) and look up `progress.answers[q.id]`. Return `{ total, studied, correct, wrong, accuracy }` where:
     - `studied === correct + wrong <= total`
     - `accuracy = studied === 0 ? 0 : Math.round((correct / studied) * 100)` (never `NaN`).
  5. `resetSubjectProgress(progress, subjectQuestionIds, storage = globalThis.localStorage)`: delete ONLY keys listed in `subjectQuestionIds` from `progress.answers`, keeping answers for other subjects intact, then persist and return updated progress.
  6. `exportProgressJson(progress)`: return pretty-printed JSON string with `{ version: 1, exportedAt: new Date().toISOString(), answers: progress.answers }`.
  7. `importProgressJson(jsonText, storage = globalThis.localStorage)`: parse and strictly validate (`version === 1`, plain object `answers`, every entry valid). On failure, throw Error with clear Vietnamese message and DO NOT touch `storage`. On success, save and return normalized progress.
- Success criteria: Zero stored counter fields; every invariant holds across retries, toggles, resets, orphan IDs, and invalid imports; `<= 200 LOC`.
- Verify: `no verification needed` (covered in Task 3.5).

### Task 3.3 — Create `js/answer-matcher.js`
- Goal: Implement deterministic 2-tier Vietnamese `fill` grading (no Levenshtein/fuzzy matching) and Unicode-safe `essay` keyword matching.
- Target files and symbols: `js/answer-matcher.js` (exports `normalizeText`, `normalizeNumericAndDate`, `foldDiacritics`, `gradeFillAnswer`, `evaluateEssayKeywords`).
- Steps:
  1. `normalizeText(input)`: `String(input ?? '').normalize('NFC').replace(/\u00A0/g, ' ').trim().toLowerCase().replace(/[–—]/g, '-').replace(/\s+/g, ' ').replace(/^[.,;:!?"'“”‘’()[\]]+|[.,;:!?"'“”‘’()[\]]+$/g, '').trim()`.
  2. `normalizeNumericAndDate(input)`: run `normalizeText()`, normalize Vietnamese dates (`ngày 02 tháng 09 năm 1945`, `02-09-1945`, `02/09/1945` -> `2/9/1945` stripping leading zeros on day/month), and strip thousands separators between digits (`(\d)[.,\s](?=\d{3}\b)` applied iteratively until stable) without stripping decimal commas like `3,5`.
  3. `foldDiacritics(input)`: `normalizeNumericAndDate(input).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd')`.
  4. `gradeFillAnswer(userInput, question)`:
     - Empty after normalization -> return `{ match: 'wrong', empty: true }`.
     - Canonicalize `user` and every entry in `question.acceptedAnswers`.
     - Tier 1: if any `normAccepted === user`, return `{ match: 'exact', matchedAnswer: rawAccepted }`.
     - Tier 2: skip if `question.strictDiacritics === true` OR `user.length <= 3`. If any `foldDiacritics(rawAccepted) === foldDiacritics(user)` (and folded length `> 3`), return `{ match: 'missing_diacritics' }`.
     - Otherwise return `{ match: 'wrong' }`.
  5. `evaluateEssayKeywords(userInput, rubricPoints)`: normalize `userInput` with `NFC` once. Escape regex metacharacters in each keyword. Match using `new RegExp('(^|[^\\p{L}\\p{N}])' + escaped + '(?=$|[^\\p{L}\\p{N}])', 'iu')` (NO ASCII `\b`, NO raw `.includes()`). Return array mirroring `rubricPoints` with `{ text, keywords, matchedKeywords, isMatched: matchedKeywords.length > 0 }`.
- Success criteria: Zero Levenshtein logic, full NFC + Unicode regex handling, `<= 200 LOC`.
- Verify: `no verification needed` (covered in Task 3.5).

### Task 3.4 — Write unit tests in `scripts/test-core.mjs`
- Goal: Exhaustively test every invariant in `storage-service.js` and `answer-matcher.js` using built-in `node:test`.
- Target files and symbols: `scripts/test-core.mjs`.
- Steps:
  1. Create a tiny in-memory `createMockStorage()` inside the test file.
  2. Test `storage-service.js`:
     - Initial empty stats: `total`, `studied=0`, `correct=0`, `wrong=0`, `accuracy=0` (no `NaN`).
     - Transitions: `unanswered -> wrong` (`studied=1, wrong=1`), `wrong -> correct` (`studied=1, correct=1, wrong=0, attempts=2`), `correct -> wrong` (`studied=1, correct=0, wrong=1, attempts=3`), same-status repeat (`studied=1, attempts=4`).
     - Lesson & type filters recalculate derived counts accurately.
     - Orphan IDs in `progress.answers` are ignored by `computeStats()`.
     - `resetSubjectProgress()` removes only the target subject's IDs and preserves another subject's IDs.
     - `exportProgressJson()` / `importProgressJson()` round-trips cleanly; malformed JSON, wrong `version`, or invalid status throws AND leaves existing storage untouched.
  3. Test `answer-matcher.js`:
     - NFD iPad string (`"Tuye\u0302n Quang"`) matches NFC `"Tuyên Quang"` as `'exact'`.
     - Whitespace (`\u00A0`), casing, outer punctuation, and thousands (`"331 000"`, `"331.000"`, `"331000"`) match `'exact'`. Decimal `"3,5"` does NOT collapse to `"35"`.
     - Date forms (`"ngày 02 tháng 09 năm 1945"`, `"02-09-1945"`, `"2/9/1945"`) match `'exact'`.
     - `"Tuyen Quang"` against `["Tuyên Quang"]` returns `'missing_diacritics'`.
     - Short/strict word (`"Ly"` against `["Lý"]` or `strictDiacritics: true`) returns `'wrong'` (NOT `'missing_diacritics'`).
     - Wrong year (`"1954"` vs `["1945"]`) returns `'wrong'`.
     - Essay keyword `"an"` matches `"bình an"` but does NOT match `"bạn"`. Vietnamese keyword `"dời đô"` matches `"Vua quyết định dời đô về Thăng Long."`.
- Success criteria: Every edge case has an explicit passing assertion in `node:test`.
- Verify: `no verification needed` (run in Task 3.5).

### Task 3.5 — Syntax, unit test, and LOC verification
- Goal: Confirm all Phase 3 modules pass syntax check, unit tests, and `<= 200 LOC`.
- Target files and symbols: `js/data-loader.js`, `js/storage-service.js`, `js/answer-matcher.js`, `scripts/test-core.mjs`.
- Steps:
  1. Run syntax check on the 3 JS modules.
  2. Run `node --test scripts/test-core.mjs`.
  3. Run mechanical LOC check across all 4 files.
- Success criteria: All checks exit 0 with 0 failures and every file `<= 200 LOC`.
- Verify: `node --check js/data-loader.js js/storage-service.js js/answer-matcher.js && node --test scripts/test-core.mjs && python -c "import pathlib; files=['js/data-loader.js','js/storage-service.js','js/answer-matcher.js','scripts/test-core.mjs']; bad=[(f,len(pathlib.Path(f).read_text(encoding='utf-8').splitlines())) for f in files if len(pathlib.Path(f).read_text(encoding='utf-8').splitlines())>200]; assert not bad, bad; print('ALL_LOC_OK')"` exits 0 with `# fail 0` and prints `ALL_LOC_OK`.

## Verification
- Task 3.5 command exits 0 (`# fail 0` and `ALL_LOC_OK`).

## Risk Assessment
- **Risk:** Regex thousands separator corrupts decimals like `3,5`. *Signal:* Test case `"3,5"` matches `"35"`. *Response:* Use `(\d)[.,\s](?=\d{3}(?:\b|[.,\s]))` lookahead requiring exactly 3 trailing digits.
- **Risk:** `node:test` complains about missing `"type": "module"` for imports. *Signal:* ERR_MODULE_NOT_FOUND or syntax warning. *Response:* Keep `scripts/test-core.mjs` as `.mjs` (which always runs as ESM in Node 25 without `package.json`). Ensure `js/*.js` uses pure ESM without `package.json` dependency.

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
