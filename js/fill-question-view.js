/**
 * Fill-in-the-blank question view with deterministic 2-tier Vietnamese grading.
 * `missing_diacritics` displays an amber retry nudge without calling `onAnswer`.
 */

import { gradeFillAnswer } from './answer-matcher.js';
import { el, makeButton, makeFeedbackBox } from './ui-helpers.js';

export function renderFillBody(card, q, { draft, result, onDraftChange, onResult, onAnswer }) {
  const inputId = `fill-${q.id}`;
  const hintId = `fill-hint-${q.id}`;
  const input = el('input', {
    type: 'text',
    id: inputId,
    className: 'fill-input',
    value: draft,
    placeholder: q.placeholder || 'Nhập câu trả lời...',
    autocomplete: 'off',
    'aria-describedby': hintId,
    onInput: (e) => onDraftChange(e.target.value),
  });

  const form = el('form', {
    className: 'fill-form',
    onSubmit: (e) => {
      e.preventDefault();
      const res = gradeFillAnswer(input.value, q);
      if (res.empty) {
        onResult({ match: 'empty' });
        return;
      }
      if (res.match === 'exact') onAnswer(q.id, 'correct');
      else if (res.match === 'wrong') onAnswer(q.id, 'wrong');
      onResult(res);
    },
  },
    el('label', { className: 'field-label', for: inputId, textContent: 'Câu trả lời ngắn của con' }),
    el('div', { className: 'fill-row' }, input, makeButton('Kiểm tra', { iconName: 'check', className: 'btn btn--primary', type: 'submit' })),
    el('p', { id: hintId, className: 'field-hint', textContent: 'Có thể gõ Enter để kiểm tra nhanh. Không phân biệt chữ hoa/thường.' })
  );
  card.append(form);

  const expl = `${q.explanation} (${q.sgkRef})`;
  if (result?.match === 'empty') {
    card.append(makeFeedbackBox('amber', 'info', 'Con hãy nhập câu trả lời trước khi bấm Kiểm tra nhé.'));
  } else if (result?.match === 'missing_diacritics') {
    card.append(makeFeedbackBox(
      'amber',
      'info',
      'Gần đúng rồi! Con kiểm tra lại dấu tiếng Việt và thử gõ lại nhé.',
      'Lần thử này chưa tính sai — con sửa dấu rồi bấm Kiểm tra lại nha.'
    ));
  } else if (result?.match === 'exact') {
    card.append(makeFeedbackBox('correct', 'check', 'Chính xác! Rất giỏi!', expl));
  } else if (result?.match === 'wrong') {
    card.append(makeFeedbackBox('wrong', 'x', `Chưa đúng. Đáp án đúng: ${q.acceptedAnswers[0]}`, expl));
  }
}
