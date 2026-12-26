/**
 * Header and Subject Picker home screen view.
 */

import { EFFECT_MODES, getEffectMode, nextMode, setEffectMode } from './effects-settings.js';
import { createIcon, el, makeButton } from './ui-helpers.js';

function countSubjectAnswers(progress, subjectId) {
  const answers = progress?.answers || {};
  const prefix = subjectId === 'lich-su-dia-li' ? 'lsdl5-' : `${subjectId}-`;
  let count = 0;
  for (const key of Object.keys(answers)) {
    if (key.startsWith(prefix)) count += 1;
  }
  return count;
}

function makeEffectsToggle() {
  const btn = el('button', {
    type: 'button',
    className: 'btn fx-toggle',
    onClick: () => { setEffectMode(nextMode(getEffectMode())); sync(); },
  });
  function sync() {
    const mode = EFFECT_MODES.find((m) => m.id === getEffectMode());
    const label = `Hiệu ứng: ${mode.label}. Bấm để đổi`;
    btn.setAttribute('aria-label', label);
    btn.title = label;
    btn.replaceChildren(createIcon(mode.icon));
  }
  sync();
  return btn;
}

export function renderHeader(headerSlot, { bundle, onBackHome }) {
  const brand = el('div', { className: 'brand-row' },
    el('div', { className: 'brand-badge' }, createIcon('book', 'app-icon app-icon--lg')),
    el('div', { style: { minInlineSize: '0' } },
      el('div', { className: 'brand-title', textContent: bundle ? bundle.subject.name : 'Ôn thi Lớp 5' }),
      el('div', { className: 'brand-sub', textContent: bundle ? bundle.subject.termLabel : 'Hệ thống kiến thức & Luyện thi Học kì 1' })
    )
  );
  const actions = bundle
    ? makeButton('Chọn môn', { iconName: 'back', className: 'btn btn--compact', onClick: onBackHome })
    : el('span', { className: 'badge badge--ready', textContent: 'Học kì 1' });
  headerSlot.replaceChildren(el('div', { className: 'header-inner' }, brand,
    el('div', { className: 'header-actions' }, makeEffectsToggle(), actions)));
}

export function renderHome(mainSlot, { subjects, progress, onOpenSubject }) {
  const hero = el('section', { className: 'home-hero' },
    el('h1', { textContent: 'Chọn môn học để bắt đầu ôn tập' }),
    el('p', { textContent: 'Học nhanh qua sơ đồ Mindmap, luyện trắc nghiệm và tự luận có chấm ý chính. Tiến độ được lưu tự động trên thiết bị này.' })
  );
  const grid = el('section', { className: 'subject-grid', 'aria-label': 'Danh sách môn học' });
  for (const subj of subjects) {
    const ready = subj.status === 'ready';
    const done = ready ? countSubjectAnswers(progress, subj.id) : 0;
    const metaText = ready
      ? (done > 0 ? `Đã học ${done} câu • Bấm để tiếp tục` : '6 bài • 124 câu hỏi sẵn sàng')
      : null;
    const card = el('button', {
      type: 'button',
      className: 'subject-card',
      disabled: !ready,
      onClick: () => onOpenSubject(subj),
    },
      el('div', { className: 'subject-card__top' },
        el('div', { className: 'subject-card__icon' }, createIcon(subj.icon, 'app-icon app-icon--lg')),
        el('span', { className: `badge ${ready ? 'badge--ready' : 'badge--soon'}`, textContent: ready ? 'Sẵn sàng' : 'Sắp có' })
      ),
      el('h2', { textContent: subj.name }),
      el('p', { textContent: subj.description }),
      metaText ? el('span', { className: 'subject-card__meta tabular-nums', textContent: metaText }) : null
    );
    card.style.setProperty('--card-accent', subj.color || '#2563EB');
    grid.append(card);
  }
  mainSlot.replaceChildren(hero, grid);
}
