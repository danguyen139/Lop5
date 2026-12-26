/**
 * MCQ practice view with stable deck per filter, immediate answer + SGK explanation,
 * retry support, and live progress getter.
 */

import { playAnswerEffect, playQuestionEnter } from './answer-effects.js';
import { createIcon, el, makeButton, makeFeedbackBox, makeSelect } from './ui-helpers.js';

const LETTERS = ['A', 'B', 'C', 'D'];

function shuffleArray(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function createMcqController(container, { lessons, questions, getProgress, onAnswer }) {
  const mcqAll = questions.filter((q) => q.type === 'mcq');
  const lessonMap = new Map(lessons.map((l) => [l.id, l]));
  let lessonFilter = 'all';
  let statusFilter = 'all';
  let shuffled = false;
  let deck = [];
  let index = 0;
  let localChoice = null;

  function buildDeck() {
    const answers = getProgress()?.answers || {};
    let list = mcqAll.filter((q) => {
      if (lessonFilter !== 'all' && q.lessonId !== lessonFilter) return false;
      const st = answers[q.id]?.status;
      if (statusFilter === 'unanswered') return !st;
      if (statusFilter === 'wrong') return st === 'wrong';
      return true;
    });
    if (shuffled) list = shuffleArray(list);
    deck = list;
    index = 0;
    localChoice = null;
  }

  function goTo(step) {
    index += step;
    localChoice = null;
    render();
    playQuestionEnter(container, step);
  }

  function render() {
    const filterBar = el('div', { className: 'filter-bar' },
      makeSelect('mcq-lesson-filter', 'Bài học', lessonFilter, [
        ['all', `Tất cả ${lessons.length} bài`],
        ...lessons.map((l) => [l.id, `Bài ${l.number}: ${l.shortTitle}`]),
      ], (v) => { lessonFilter = v; buildDeck(); render(); }),
      makeSelect('mcq-status-filter', 'Trạng thái', statusFilter, [
        ['all', 'Tất cả câu'],
        ['unanswered', 'Chưa học'],
        ['wrong', 'Đang làm sai'],
      ], (v) => { statusFilter = v; buildDeck(); render(); }),
      makeButton(shuffled ? 'Đang trộn ngẫu nhiên' : 'Trộn câu', {
        iconName: 'shuffle',
        className: shuffled ? 'btn btn--active' : 'btn btn--soft',
        ariaPressed: shuffled,
        onClick: () => { shuffled = !shuffled; buildDeck(); render(); },
      })
    );

    const shell = el('div', { className: 'quiz-shell' }, filterBar);
    if (deck.length === 0) {
      shell.append(el('div', { className: 'placeholder-card', textContent: 'Không có câu hỏi trắc nghiệm nào khớp bộ lọc này. Con hãy thử chọn bộ lọc khác nhé!' }));
      container.replaceChildren(shell);
      return;
    }

    const q = deck[index];
    const lesson = lessonMap.get(q.lessonId);
    const savedStatus = getProgress()?.answers?.[q.id]?.status;
    const locked = localChoice !== null;
    const isCorrect = locked && localChoice === q.answerIndex;

    const lessonChip = el('span', { className: 'lesson-chip', textContent: `Bài ${lesson?.number ?? ''}` });
    if (lesson?.color) lessonChip.style.setProperty('--chip-color', lesson.color);
    const statusChip = savedStatus
      ? el('span', { className: `status-chip status-chip--${savedStatus}`, textContent: savedStatus === 'correct' ? 'Đã đúng' : 'Cần ôn lại' })
      : el('span', { className: 'status-chip', textContent: 'Chưa làm' });

    const meta = el('div', { className: 'quiz-meta' },
      el('div', { className: 'quiz-badges' }, lessonChip, el('span', { className: 'sgk-chip', textContent: q.sgkRef }), statusChip),
      el('span', { className: 'field-label tabular-nums', textContent: `Câu ${index + 1}/${deck.length}` })
    );

    const optsWrap = el('div', { className: 'options-list', role: 'group', 'aria-label': 'Chọn một đáp án đúng' });
    q.options.forEach((optText, i) => {
      let cls = 'option-btn';
      let icon = null;
      if (locked) {
        if (i === q.answerIndex) { cls += ' is-correct'; icon = createIcon('check'); }
        else if (i === localChoice) { cls += ' is-wrong'; icon = createIcon('x'); }
      }
      const btn = el('button', {
        type: 'button',
        className: cls,
        disabled: locked,
        onClick: () => {
          localChoice = i;
          const status = i === q.answerIndex ? 'correct' : 'wrong';
          onAnswer(q.id, status);
          render();
          playAnswerEffect(container, q.id, status);
        },
      }, el('span', { className: 'option-key', textContent: LETTERS[i] }), el('span', { className: 'option-text', textContent: optText }));
      if (icon) btn.append(icon);
      optsWrap.append(btn);
    });

    const card = el('article', { className: 'quiz-card' }, meta, el('h2', { className: 'quiz-prompt', textContent: q.prompt }), optsWrap);

    if (locked) {
      card.append(makeFeedbackBox(
        isCorrect ? 'correct' : 'wrong',
        isCorrect ? 'check' : 'x',
        isCorrect ? 'Chính xác! Giỏi lắm!' : `Chưa đúng. Đáp án đúng là ${LETTERS[q.answerIndex]}.`,
        `${q.explanation} (${q.sgkRef})`
      ));
    }

    const nav = el('div', { className: 'quiz-nav' },
      el('div', { className: 'quiz-nav__group' },
        makeButton('Câu trước', { iconName: 'back', disabled: index === 0, onClick: () => goTo(-1) }),
        makeButton('Làm lại câu này', { iconName: 'reset', disabled: !locked, onClick: () => { localChoice = null; render(); } })
      ),
      makeButton('Câu tiếp theo', { iconName: 'next', className: 'btn btn--primary', disabled: index >= deck.length - 1, onClick: () => goTo(1) })
    );
    card.append(nav);
    shell.append(card);
    container.replaceChildren(shell);
  }

  buildDeck();
  render();
  return { sync: () => { buildDeck(); render(); }, render };
}
