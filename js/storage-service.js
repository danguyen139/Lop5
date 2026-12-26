/**
 * Mastery progress store: single source of truth (`lop5:v1:progress`),
 * derived-only stats, subject-scoped reset, and atomic validated backup/restore.
 */

export const STORAGE_KEY = 'lop5:v1:progress';
export const SCHEMA_VERSION = 1;

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const VALID_STATUSES = new Set(['correct', 'wrong']);

function isPlainObject(val) {
  return val !== null && typeof val === 'object' && !Array.isArray(val);
}

function isValidEntry(entry) {
  return (
    isPlainObject(entry) &&
    VALID_STATUSES.has(entry.status) &&
    Number.isInteger(entry.attempts) &&
    entry.attempts >= 0 &&
    Number.isFinite(entry.updatedAt)
  );
}

function sanitizeAnswers(rawAnswers) {
  const clean = {};
  for (const key of Object.keys(rawAnswers)) {
    if (FORBIDDEN_KEYS.has(key)) {
      throw new Error(`Phát hiện khoá không an toàn trong dữ liệu sao lưu: ${key}`);
    }
    const entry = rawAnswers[key];
    if (!isValidEntry(entry)) {
      throw new Error(`Bản ghi câu hỏi "${key}" không đúng định dạng hợp lệ.`);
    }
    clean[key] = {
      status: entry.status,
      attempts: entry.attempts,
      updatedAt: entry.updatedAt,
    };
  }
  return clean;
}

function resolveStorage(storage) {
  if (storage !== undefined) return storage;
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

export function createEmptyProgress() {
  return { version: SCHEMA_VERSION, answers: {} };
}

export function saveProgress(progress, storage) {
  const target = resolveStorage(storage);
  if (!target) return false;
  try {
    target.setItem(STORAGE_KEY, JSON.stringify(progress));
    return true;
  } catch {
    return false;
  }
}

export function loadProgress(storage) {
  const target = resolveStorage(storage);
  if (!target) return createEmptyProgress();
  try {
    const raw = target.getItem(STORAGE_KEY);
    if (!raw) return createEmptyProgress();
    const parsed = JSON.parse(raw);
    if (!isPlainObject(parsed) || parsed.version !== SCHEMA_VERSION || !isPlainObject(parsed.answers)) {
      return createEmptyProgress();
    }
    const answers = {};
    for (const key of Object.keys(parsed.answers)) {
      if (FORBIDDEN_KEYS.has(key)) continue;
      const entry = parsed.answers[key];
      if (isValidEntry(entry)) {
        answers[key] = { status: entry.status, attempts: entry.attempts, updatedAt: entry.updatedAt };
      }
    }
    return { version: SCHEMA_VERSION, answers };
  } catch {
    return createEmptyProgress();
  }
}

export function recordAnswer(progress, questionId, status, storage) {
  if (!VALID_STATUSES.has(status)) {
    throw new Error(`Trạng thái câu trả lời không hợp lệ: ${status}`);
  }
  if (typeof questionId !== 'string' || !questionId || FORBIDDEN_KEYS.has(questionId)) {
    throw new Error('Mã câu hỏi không hợp lệ.');
  }
  const baseAnswers = isPlainObject(progress?.answers) ? progress.answers : {};
  const prev = baseAnswers[questionId];
  const next = {
    version: SCHEMA_VERSION,
    answers: {
      ...baseAnswers,
      [questionId]: {
        status,
        attempts: (Number.isInteger(prev?.attempts) ? prev.attempts : 0) + 1,
        updatedAt: Date.now(),
      },
    },
  };
  saveProgress(next, storage);
  return next;
}

export function computeStats(questions, progress, filter = {}) {
  const list = Array.isArray(questions) ? questions : [];
  const lessonId = filter?.lessonId;
  const type = filter?.type;
  const matchLesson = lessonId === undefined || lessonId === null || lessonId === '' || lessonId === 'all';
  const matchType = type === undefined || type === null || type === '' || type === 'all';
  const answers = isPlainObject(progress?.answers) ? progress.answers : {};

  let total = 0;
  let correct = 0;
  let wrong = 0;
  for (const q of list) {
    if (!matchLesson && q.lessonId !== lessonId) continue;
    if (!matchType && q.type !== type) continue;
    total += 1;
    const rec = answers[q.id];
    if (rec?.status === 'correct') correct += 1;
    else if (rec?.status === 'wrong') wrong += 1;
  }
  const studied = correct + wrong;
  const accuracy = studied === 0 ? 0 : Math.round((correct / studied) * 100);
  return { total, studied, correct, wrong, accuracy };
}

export function resetSubjectProgress(progress, subjectQuestionIds, storage) {
  const baseAnswers = isPlainObject(progress?.answers) ? progress.answers : {};
  const removeSet = new Set(Array.isArray(subjectQuestionIds) ? subjectQuestionIds : []);
  const answers = {};
  for (const key of Object.keys(baseAnswers)) {
    if (!removeSet.has(key)) answers[key] = { ...baseAnswers[key] };
  }
  const next = { version: SCHEMA_VERSION, answers };
  saveProgress(next, storage);
  return next;
}

export function exportProgressJson(progress) {
  return JSON.stringify(
    {
      version: SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      answers: isPlainObject(progress?.answers) ? progress.answers : {},
    },
    null,
    2
  );
}

export function importProgressJson(jsonText, storage) {
  if (typeof jsonText !== 'string' || !jsonText.trim()) {
    throw new Error('Nội dung sao lưu đang trống.');
  }
  let parsed;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    throw new Error('Dữ liệu không đúng định dạng JSON.');
  }
  if (!isPlainObject(parsed) || parsed.version !== SCHEMA_VERSION || !isPlainObject(parsed.answers)) {
    throw new Error('Phiên bản hoặc cấu trúc file sao lưu không hợp lệ.');
  }
  const next = { version: SCHEMA_VERSION, answers: sanitizeAnswers(parsed.answers) };
  saveProgress(next, storage);
  return next;
}
