/**
 * Hybrid Written/Essay view:
 * - `fill`: delegated to `fill-question-view.js` (2-tier Vietnamese grading).
 * - `essay`: optional textarea, model answer + live Unicode keyword checklist (reveal does NOT record status),
 *            plus explicit self-grade buttons.
 */

import { playAnswerEffect, playQuestionEnter } from './answer-effects.js';
import { evaluateEssayKeywords } from './answer-matcher.js';
import { renderFillBody } from './fill-question-view.js';
import { createIcon, el, makeButton, makeSelect } from './ui-helpers.js';

const FILL_EFFECTS = { exact: 'correct', wrong: 'wrong' };

export function createEssayController(container, { lessons, questions, getProgress, onAnswer }) {
  const allWritten = questions.filter((q) => q.type === 'fill' || q.type === 'essay');
  const lessonMap = new Map(lessons.map((l) => [l.id, l]));
  let lessonFilter = 'all';
  let typeFilter = 'all';
  let deck = [];
  let index = 0;
  let fillDraft = '';
  let fillResult = null;
  let essayDraft = '';
  let essayRevealed = false;

  function resetQuestionLocal() {
    fillDraft = '';
    fillResult = null;
    essayDraft = '';
    essayRevealed = false;
  }

  function buildDeck() {
    deck = allWritten.filter((q) => {
      if (lessonFilter !== 'all' && q.lessonId !== lessonFilter) return false;
      if (typeFilter !== 'all' && q.type !== typeFilter) return false;
      return true;
    });
    index = 0;
    resetQuestionLocal();
  }

  function goTo(step) {
    index += step;
    resetQuestionLocal();
    render();
    playQuestionEnter(container, step);
  }

  function selfGrade(q, status) {
    onAnswer(q.id, status);
    render();
    playAnswerEffect(container, q.id, status);
  }

  function buildRubricList(q) {
    const results = evaluateEssayKeywords(essayDraft, q.rubricPoints);
    const list = el('ul', { className: 'rubric-list' });
    for (const item of results) {
      list.append(el('li', { className: `rubric-item ${item.isMatched ? 'is-hit' : ''}`.trim() },
        createIcon(item.isMatched ? 'check' : 'info'),
        el('div', {},
          el('div', { textContent: item.text }),
          item.matchedKeywords.length
            ? el('div', { className: 'field-hint', textContent: `Trùng ý: ${item.matchedKeywords.join(', ')}` })
            : null
        )
      ));
    }
    return list;
  }

  function renderEssayBody(card, q) {
    const areaId = `essay-${q.id}`;
    const rubricWrap = el('div');
    const area = el('textarea', {
      id: areaId,
      className: 'essay-textarea',
      value: essayDraft,
      placeholder: 'Gõ câu trả lời tại đây (hoặc trả lời miệng / viết ra giấy rồi xem đáp án mẫu)...',
      onInput: (e) => {
        essayDraft = e.target.value;
        if (essayRevealed) rubricWrap.replaceChildren(buildRubricList(q));
      },
    });
    card.append(
      el('div', { className: 'fill-form' },
        el('label', { className: 'field-label', for: areaId, textContent: 'Bài làm của con (không bắt buộc nếu con trả lời miệng)' }),
        area
      ),
      makeButton(essayRevealed ? 'Ẩn đáp án mẫu & ý chính' : 'Xem đáp án mẫu & ý chính', {
        iconName: essayRevealed ? 'eyeOff' : 'eye',
        className: 'btn btn--soft',
        ariaPressed: essayRevealed,
        onClick: () => { essayRevealed = !essayRevealed; render(); },
      })
    );

    if (essayRevealed) {
      rubricWrap.replaceChildren(buildRubricList(q));
      const savedStatus = getProgress()?.answers?.[q.id]?.status;
      const gradeRow = el('div', { className: 'self-grade-row' },
        makeButton('Đúng / Đủ ý', {
          iconName: 'check',
          className: savedStatus === 'correct' ? 'btn btn--success' : 'btn',
          ariaPressed: savedStatus === 'correct',
          onClick: () => selfGrade(q, 'correct'),
        }),
        makeButton('Chưa đúng / Cần ôn lại', {
          iconName: 'x',
          className: savedStatus === 'wrong' ? 'btn btn--danger' : 'btn',
          ariaPressed: savedStatus === 'wrong',
          onClick: () => selfGrade(q, 'wrong'),
        })
      );
      card.append(el('div', { className: 'model-panel' },
        el('h3', { textContent: 'Đáp án mẫu tham khảo' }),
        el('p', { textContent: q.modelAnswer }),
        el('p', { className: 'field-hint', textContent: `${q.explanation} (${q.sgkRef})` }),
        el('h3', { textContent: 'Các ý chính cần có (tự động tô xanh ý con viết trúng)' }),
        rubricWrap,
        el('p', { className: 'field-hint', textContent: 'Con đối chiếu bài làm rồi tự chấm bên dưới nhé (xem đáp án mẫu chưa tính điểm):' }),
        gradeRow
      ));
    }
  }

  function render() {
    const filterBar = el('div', { className: 'filter-bar' },
      makeSelect('essay-lesson-filter', 'Bài học', lessonFilter, [
        ['all', `Tất cả ${lessons.length} bài`],
        ...lessons.map((l) => [l.id, `Bài ${l.number}: ${l.shortTitle}`]),
      ], (v) => { lessonFilter = v; buildDeck(); render(); }),
      makeSelect('essay-type-filter', 'Dạng câu hỏi', typeFilter, [
        ['all', 'Tất cả (Điền khuyết + Tự luận)'],
        ['fill', 'Điền khuyết ngắn'],
        ['essay', 'Tự luận trình bày'],
      ], (v) => { typeFilter = v; buildDeck(); render(); })
    );
    const shell = el('div', { className: 'quiz-shell' }, filterBar);
    if (deck.length === 0) {
      shell.append(el('div', { className: 'placeholder-card', textContent: 'Không có câu hỏi nào khớp bộ lọc này.' }));
      container.replaceChildren(shell);
      return;
    }

    const q = deck[index];
    const lesson = lessonMap.get(q.lessonId);
    const savedStatus = getProgress()?.answers?.[q.id]?.status;
    const lessonChip = el('span', { className: 'lesson-chip', textContent: `Bài ${lesson?.number ?? ''}` });
    if (lesson?.color) lessonChip.style.setProperty('--chip-color', lesson.color);
    const typeLabel = q.type === 'fill' ? 'Điền khuyết' : 'Tự luận';
    const statusChip = savedStatus
      ? el('span', { className: `status-chip status-chip--${savedStatus}`, textContent: savedStatus === 'correct' ? 'Đã đúng' : 'Cần ôn lại' })
      : el('span', { className: 'status-chip', textContent: 'Chưa chấm' });

    const card = el('article', { className: 'quiz-card' },
      el('div', { className: 'quiz-meta' },
        el('div', { className: 'quiz-badges' }, lessonChip, el('span', { className: 'sgk-chip', textContent: `${typeLabel} • ${q.sgkRef}` }), statusChip),
        el('span', { className: 'field-label tabular-nums', textContent: `Câu ${index + 1}/${deck.length}` })
      ),
      el('h2', { className: 'quiz-prompt', textContent: q.prompt })
    );
    if (q.type === 'fill') {
      renderFillBody(card, q, {
        draft: fillDraft,
        result: fillResult,
        onDraftChange: (v) => { fillDraft = v; },
        onResult: (res) => {
          fillResult = res;
          render();
          playAnswerEffect(container, q.id, FILL_EFFECTS[res.match] ?? 'nudge');
        },
        onAnswer,
      });
    } else {
      renderEssayBody(card, q);
    }

    card.append(el('div', { className: 'quiz-nav' },
      el('div', { className: 'quiz-nav__group' },
        makeButton('Câu trước', { iconName: 'back', disabled: index === 0, onClick: () => goTo(-1) }),
        makeButton('Làm lại câu này', { iconName: 'reset', onClick: () => { resetQuestionLocal(); render(); } })
      ),
      makeButton('Câu tiếp theo', { iconName: 'next', className: 'btn btn--primary', disabled: index >= deck.length - 1, onClick: () => goTo(1) })
    ));
    shell.append(card);
    container.replaceChildren(shell);
  }

  buildDeck();
  render();
  return { sync: () => { buildDeck(); render(); }, render };
}
