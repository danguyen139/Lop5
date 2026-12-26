/**
 * Deterministic 2-tier Vietnamese fill matcher (zero Levenshtein)
 * and Unicode-aware essay keyword evaluator.
 */

const TONE_MAP = [
  ['oà', 'òa'], ['oá', 'óa'], ['oả', 'ỏa'], ['oã', 'õa'], ['oạ', 'ọa'],
  ['oè', 'òe'], ['oé', 'óe'], ['oẻ', 'ỏe'], ['oẽ', 'õe'], ['oẹ', 'ọe'],
  ['uỳ', 'ùy'], ['uý', 'úy'], ['uỷ', 'ủy'], ['uỹ', 'ũy'], ['uỵ', 'ụy'],
];

function canonicalizeTone(text) {
  let out = text;
  for (const [oldForm, newForm] of TONE_MAP) {
    out = out.replaceAll(oldForm, newForm);
  }
  return out;
}

export function normalizeText(input) {
  const s = String(input ?? '')
    .normalize('NFC')
    .replace(/\u00A0/g, ' ')
    .trim()
    .toLowerCase()
    .replace(/\s*[-–—]\s*/g, '-')
    .replace(/\s+/g, ' ')
    .replace(/^[.,;:!?"'“”‘’()[\]]+|[.,;:!?"'“”‘’()[\]]+$/g, '')
    .trim();
  return canonicalizeTone(s);
}

export function normalizeNumericAndDate(input) {
  let s = normalizeText(input);
  // Normalize Vietnamese written dates: "ngày 02 tháng 09 năm 1945" -> "2/9/1945"
  s = s.replace(
    /^(?:ngày\s+)?(\d{1,2})\s+tháng\s+(\d{1,2})\s+năm\s+(\d{4})$/,
    (_, d, m, y) => `${Number(d)}/${Number(m)}/${y}`
  );
  // Normalize numeric slash/dash dates: "02-09-1945" or "02/09/1945" -> "2/9/1945"
  s = s.replace(
    /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/,
    (_, d, m, y) => `${Number(d)}/${Number(m)}/${y}`
  );
  // Strip thousands separators between digit groups without altering decimals like "3,5"
  let prev;
  do {
    prev = s;
    s = s.replace(/(\d)[.,\s](?=\d{3}(?:\b|[.,\s]))/g, '$1');
  } while (s !== prev);
  return s;
}

export function foldDiacritics(input) {
  return normalizeNumericAndDate(input)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');
}

export function gradeFillAnswer(userInput, question) {
  const user = normalizeNumericAndDate(userInput);
  if (!user) return { match: 'wrong', empty: true };
  const accepted = Array.isArray(question?.acceptedAnswers) ? question.acceptedAnswers : [];

  for (const raw of accepted) {
    if (normalizeNumericAndDate(raw) === user) {
      return { match: 'exact', matchedAnswer: raw };
    }
  }

  if (question?.strictDiacritics === true || user.length <= 3) {
    return { match: 'wrong' };
  }

  const foldedUser = foldDiacritics(user);
  for (const raw of accepted) {
    const foldedAcc = foldDiacritics(raw);
    if (foldedAcc.length > 3 && foldedAcc === foldedUser) {
      return { match: 'missing_diacritics' };
    }
  }

  return { match: 'wrong' };
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function evaluateEssayKeywords(userInput, rubricPoints) {
  const normalizedInput = normalizeText(userInput);
  const points = Array.isArray(rubricPoints) ? rubricPoints : [];
  return points.map((pt) => {
    const keywords = Array.isArray(pt?.keywords) ? pt.keywords : [];
    const matchedKeywords = [];
    for (const kw of keywords) {
      const normKw = normalizeText(kw);
      if (!normKw || !normalizedInput) continue;
      const re = new RegExp(`(^|[^\\p{L}\\p{N}])${escapeRegExp(normKw)}(?=$|[^\\p{L}\\p{N}])`, 'iu');
      if (re.test(normalizedInput)) matchedKeywords.push(kw);
    }
    return {
      text: pt?.text ?? '',
      keywords,
      matchedKeywords,
      isMatched: matchedKeywords.length > 0,
    };
  });
}
