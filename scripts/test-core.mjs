import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import { loadSubjects, loadSubjectBundle, clearDataCache } from '../js/data-loader.js';
import {
  STORAGE_KEY,
  loadProgress,
  recordAnswer,
  computeStats,
  resetSubjectProgress,
  exportProgressJson,
  importProgressJson,
} from '../js/storage-service.js';
import {
  normalizeText,
  normalizeNumericAndDate,
  gradeFillAnswer,
  evaluateEssayKeywords,
} from '../js/answer-matcher.js';

function makeStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    dump: () => Object.fromEntries(map.entries()),
  };
}

test('storage-service: Mastery stats transitions, filters & orphan-ID immunity', () => {
  const st = makeStorage();
  const questions = [
    { id: 'lsdl5-b01-mcq-01', lessonId: 'b01', type: 'mcq' },
    { id: 'lsdl5-b01-fill-01', lessonId: 'b01', type: 'fill' },
    { id: 'lsdl5-b03-mcq-01', lessonId: 'b03', type: 'mcq' },
  ];
  let p = loadProgress(st);
  assert.deepEqual(computeStats(questions, p), { total: 3, studied: 0, correct: 0, wrong: 0, accuracy: 0 });
  assert.deepEqual(computeStats(questions, p, { lessonId: 'all', type: '' }), { total: 3, studied: 0, correct: 0, wrong: 0, accuracy: 0 });

  p = recordAnswer(p, 'lsdl5-b01-mcq-01', 'wrong', st);
  assert.deepEqual(computeStats(questions, p), { total: 3, studied: 1, correct: 0, wrong: 1, accuracy: 0 });
  assert.equal(p.answers['lsdl5-b01-mcq-01'].attempts, 1);

  p = recordAnswer(p, 'lsdl5-b01-mcq-01', 'correct', st);
  assert.deepEqual(computeStats(questions, p), { total: 3, studied: 1, correct: 1, wrong: 0, accuracy: 100 });
  assert.equal(p.answers['lsdl5-b01-mcq-01'].attempts, 2);

  p = recordAnswer(p, 'lsdl5-b01-mcq-01', 'wrong', st);
  assert.deepEqual(computeStats(questions, p), { total: 3, studied: 1, correct: 0, wrong: 1, accuracy: 0 });
  assert.equal(p.answers['lsdl5-b01-mcq-01'].attempts, 3);

  p = recordAnswer(p, 'lsdl5-b01-mcq-01', 'wrong', st);
  assert.equal(p.answers['lsdl5-b01-mcq-01'].attempts, 4);

  p = recordAnswer(p, 'orphan-old-id', 'correct', st);
  assert.deepEqual(computeStats(questions, p), { total: 3, studied: 1, correct: 0, wrong: 1, accuracy: 0 });
  assert.deepEqual(computeStats(questions, p, { lessonId: 'b01', type: 'mcq' }), { total: 1, studied: 1, correct: 0, wrong: 1, accuracy: 0 });
});

test('storage-service: subject-scoped reset & atomic prototype-safe import/export', () => {
  const st = makeStorage();
  let p = loadProgress(st);
  p = recordAnswer(p, 'lsdl5-b01-mcq-01', 'correct', st);
  p = recordAnswer(p, 'kh5-b01-mcq-01', 'wrong', st);

  const exported = exportProgressJson(p);
  const afterReset = resetSubjectProgress(p, ['lsdl5-b01-mcq-01'], st);
  assert.equal(afterReset.answers['lsdl5-b01-mcq-01'], undefined);
  assert.equal(afterReset.answers['kh5-b01-mcq-01'].status, 'wrong');

  const restored = importProgressJson(exported, st);
  assert.equal(restored.answers['lsdl5-b01-mcq-01'].status, 'correct');

  const snapshot = st.getItem(STORAGE_KEY);
  assert.throws(() => importProgressJson('{bad json', st));
  assert.throws(() => importProgressJson('{"version":2,"answers":{}}', st));
  assert.throws(() => importProgressJson('{"version":1,"answers":{"a":{"status":"hack","attempts":1,"updatedAt":1}}}', st));
  assert.throws(() => importProgressJson('{"version":1,"answers":{"__proto__":{"status":"correct","attempts":1,"updatedAt":1}}}', st));
  assert.equal(st.getItem(STORAGE_KEY), snapshot);
});

test('storage-service: gracefully handles throwing localStorage', () => {
  const broken = {
    getItem: () => { throw new Error('SecurityError'); },
    setItem: () => { throw new Error('QuotaExceededError'); },
  };
  const p = loadProgress(broken);
  assert.deepEqual(p, { version: 1, answers: {} });
  const next = recordAnswer(p, 'lsdl5-b01-mcq-01', 'correct', broken);
  assert.equal(next.answers['lsdl5-b01-mcq-01'].status, 'correct');
});

test('answer-matcher: Vietnamese NFC, oa/oe/uy tone placement, numbers & dates', () => {
  assert.equal(gradeFillAnswer('Tuye\u0302n Quang', { acceptedAnswers: ['Tuyên Quang'] }).match, 'exact');
  assert.equal(gradeFillAnswer('\u00A0Tuyên   Quang! ', { acceptedAnswers: ['Tuyên Quang'] }).match, 'exact');
  assert.equal(gradeFillAnswer('Khánh Hòa', { acceptedAnswers: ['Khánh Hoà'] }).match, 'exact');
  assert.equal(gradeFillAnswer('Thủy triều', { acceptedAnswers: ['thuỷ triều'] }).match, 'exact');
  assert.equal(gradeFillAnswer('Tuyen Quang', { acceptedAnswers: ['Tuyên Quang'] }).match, 'missing_diacritics');
  assert.equal(gradeFillAnswer('Ly', { acceptedAnswers: ['Lý'] }).match, 'wrong');
  assert.equal(gradeFillAnswer('Tuyen Quang', { acceptedAnswers: ['Tuyên Quang'], strictDiacritics: true }).match, 'wrong');
  assert.equal(gradeFillAnswer('1954', { acceptedAnswers: ['1945'] }).match, 'wrong');
  assert.equal(normalizeNumericAndDate('1.000.000'), '1000000');
  assert.equal(normalizeNumericAndDate('331 000'), '331000');
  assert.equal(normalizeNumericAndDate('3,5'), '3,5');
  assert.equal(normalizeNumericAndDate('1945'), '1945');
  assert.equal(normalizeNumericAndDate('ngày 02 tháng 09 năm 1945'), '2/9/1945');
  assert.equal(normalizeNumericAndDate('02-09-1945'), '2/9/1945');
  assert.equal(gradeFillAnswer('1418 - 1427', { acceptedAnswers: ['1418–1427'] }).match, 'exact');
  assert.equal(gradeFillAnswer('bắc-nam', { acceptedAnswers: ['bắc – nam'] }).match, 'exact');
  assert.equal(gradeFillAnswer('Cam - pu - chia', { acceptedAnswers: ['Cam-pu-chia'] }).match, 'exact');
});

test('answer-matcher: Unicode essay keyword boundaries & whitespace/dash/tone folding', () => {
  const res = evaluateEssayKeywords('- Người bạn tốt\nluôn bình   an.\nGiảng hòa và\n1418 - 1427.', [
    { text: 'Bình an', keywords: ['an'] },
    { text: 'Giảng hoà', keywords: ['giảng hoà'] },
    { text: 'Mốc năm', keywords: ['1418–1427'] },
    { text: 'Không trúng', keywords: ['dời đô'] },
    { text: 'Đầu dòng gạch nối', keywords: ['người bạn'] },
  ]);
  assert.equal(res[0].isMatched, true);
  assert.equal(evaluateEssayKeywords('Người bạn tốt', [{ text: 'Từ an', keywords: ['an'] }])[0].isMatched, false);
  assert.equal(res[1].isMatched, true);
  assert.equal(res[2].isMatched, true);
  assert.equal(res[3].isMatched, false);
  assert.equal(res[4].isMatched, true);
});

test('data-loader: relative fetch, trailing slash trim, failure non-caching & cache reuse', async () => {
  clearDataCache();
  let calls = 0;
  const okFetch = async (url) => {
    calls += 1;
    const payload = url.endsWith('subjects.json') ? [{ id: 's1', name: 'S1', status: 'ready', dataPath: './data/s1/' }] : [];
    return { ok: true, json: async () => payload };
  };
  const subjects = await loadSubjects(okFetch);
  assert.equal(subjects.length, 1);
  await loadSubjects(okFetch);
  assert.equal(calls, 1);

  clearDataCache();
  const failFetch = async (url) => (url.includes('questions') ? { ok: false, status: 500 } : { ok: true, json: async () => [] });
  await assert.rejects(() => loadSubjectBundle(subjects[0], failFetch));

  const urls = [];
  const bundleFetch = async (url) => {
    urls.push(url);
    return { ok: true, json: async () => [] };
  };
  await loadSubjectBundle(subjects[0], bundleFetch);
  await loadSubjectBundle(subjects[0], bundleFetch);
  assert.equal(urls.length, 3);
  assert.ok(urls.includes('./data/s1/lessons.json'));
});

test('questions bank: balanced MCQ, zero placeholder leaks, deduped rubrics & Grade 5 variants', () => {
  const qs = JSON.parse(fs.readFileSync(new URL('../data/lich-su-dia-li/questions.json', import.meta.url), 'utf8'));
  const byId = new Map(qs.map((q) => [q.id, q]));
  const mcqs = qs.filter((q) => q.type === 'mcq');
  const overall = [0, 0, 0, 0];
  const perLesson = new Map();
  for (const q of mcqs) {
    overall[q.answerIndex] += 1;
    const arr = perLesson.get(q.lessonId) ?? [0, 0, 0, 0];
    arr[q.answerIndex] += 1;
    perLesson.set(q.lessonId, arr);
  }
  for (const c of overall) assert.ok(c >= mcqs.length * 0.2 && c <= mcqs.length * 0.3, `unbalanced MCQ: ${overall}`);
  for (const [lid, arr] of perLesson) assert.ok(arr.every((c) => c >= 2), `lesson ${lid} skewed: ${arr}`);

  for (const q of qs.filter((x) => x.type === 'fill')) {
    const ph = String(q.placeholder ?? '').replace(/^ví dụ:\s*/i, '');
    if (ph) assert.notEqual(gradeFillAnswer(ph, q).match, 'exact', `placeholder leak in ${q.id}`);
  }
  for (const q of qs.filter((x) => x.type === 'essay')) {
    for (const pt of q.rubricPoints) {
      const seen = pt.keywords.map((k) => normalizeText(k));
      assert.equal(new Set(seen).size, seen.length, `dup rubric kw in ${q.id}: ${pt.text}`);
    }
  }
  assert.equal(gradeFillAnswer('Trần Hưng Đạo', byId.get('lsdl5-b10-fill-03')).match, 'exact');
  assert.equal(gradeFillAnswer('thầy Chu Văn An', byId.get('lsdl5-b10-fill-04')).match, 'exact');
  assert.equal(gradeFillAnswer('Trạng nguyên Lương Thế Vinh', byId.get('lsdl5-b12-fill-04')).match, 'exact');
  assert.equal(gradeFillAnswer('34 đơn vị hành chính', byId.get('lsdl5-b01-fill-01')).match, 'exact');
  assert.equal(gradeFillAnswer('năm 208 trước Công nguyên', byId.get('lsdl5-b05-fill-02')).match, 'exact');
  assert.equal(gradeFillAnswer('chữ S', byId.get('lsdl5-b01-fill-05')).match, 'exact');
  assert.equal(gradeFillAnswer('chu s', byId.get('lsdl5-b01-fill-05')).match, 'wrong');
  const p3 = evaluateEssayKeywords('Em không nhớ cách cân con voi', byId.get('lsdl5-b12-essay-03').rubricPoints)[2];
  assert.equal(p3.isMatched, false);
});
