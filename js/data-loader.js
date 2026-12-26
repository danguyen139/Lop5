/**
 * Zero-build relative-path JSON loader with safe in-memory caching.
 */

let subjectsCache = null;
const bundleCache = new Map();

async function fetchJson(url, fetchFn, label) {
  let res;
  try {
    res = await fetchFn(url);
  } catch (err) {
    throw new Error(`Không thể kết nối để tải ${label}: ${err.message}`);
  }
  if (!res || !res.ok) {
    const status = res ? res.status : 'unknown';
    throw new Error(`Không thể tải ${label} (HTTP ${status}).`);
  }
  try {
    return await res.json();
  } catch {
    throw new Error(`Dữ liệu ${label} không hợp lệ (lỗi JSON).`);
  }
}

export async function loadSubjects(fetchFn = globalThis.fetch) {
  if (subjectsCache) return subjectsCache;
  const data = await fetchJson('./data/subjects.json', fetchFn, 'danh sách môn học');
  if (!Array.isArray(data)) {
    throw new Error('Dữ liệu danh sách môn học phải là một mảng.');
  }
  subjectsCache = data;
  return subjectsCache;
}

export async function loadSubjectBundle(subject, fetchFn = globalThis.fetch) {
  if (!subject || subject.status !== 'ready' || typeof subject.dataPath !== 'string' || !subject.dataPath.trim()) {
    throw new Error('Môn học chưa sẵn sàng hoặc thiếu đường dẫn dữ liệu.');
  }
  const key = subject.id;
  if (bundleCache.has(key)) return bundleCache.get(key);

  const base = subject.dataPath.trim().replace(/\/+$/, '');
  const [lessons, mindmaps, questions] = await Promise.all([
    fetchJson(`${base}/lessons.json`, fetchFn, `danh sách bài học (${subject.name})`),
    fetchJson(`${base}/mindmaps.json`, fetchFn, `sơ đồ Mindmap (${subject.name})`),
    fetchJson(`${base}/questions.json`, fetchFn, `ngân hàng câu hỏi (${subject.name})`),
  ]);

  const bundle = { subject, lessons, mindmaps, questions };
  bundleCache.set(key, bundle);
  return bundle;
}

export function clearDataCache() {
  subjectsCache = null;
  bundleCache.clear();
}
