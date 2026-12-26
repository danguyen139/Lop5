/**
 * Header and Subject Picker home screen view.
 */

import { createIcon, el, makeButton } from './ui-helpers.js';

export function renderHeader(headerSlot, { bundle, onBackHome }) {
  const brand = el('div', { className: 'brand-row' },
    el('div', { className: 'brand-badge' }, createIcon('book', 'app-icon app-icon--lg')),
    el('div', {},
      el('div', { className: 'brand-title', textContent: bundle ? bundle.subject.name : 'Ôn thi Lớp 5' }),
      el('div', { className: 'brand-sub', textContent: bundle ? bundle.subject.termLabel : 'Hệ thống kiến thức & Luyện thi Học kì 1' })
    )
  );
  const actions = bundle
    ? makeButton('Chọn môn khác', { iconName: 'back', onClick: onBackHome })
    : el('span', { className: 'badge badge--ready', textContent: 'Học kì 1' });
  headerSlot.replaceChildren(el('div', { className: 'header-inner' }, brand, actions));
}

export function renderHome(mainSlot, { subjects, onOpenSubject }) {
  const hero = el('section', { className: 'home-hero' },
    el('h1', { textContent: 'Chọn môn học để bắt đầu ôn tập' }),
    el('p', { textContent: 'Học nhanh qua sơ đồ Mindmap, luyện trắc nghiệm và tự luận có chấm ý chính. Tiến độ được lưu tự động trên thiết bị này.' })
  );
  const grid = el('section', { className: 'subject-grid', 'aria-label': 'Danh sách môn học' });
  for (const subj of subjects) {
    const ready = subj.status === 'ready';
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
      el('p', { textContent: subj.description })
    );
    card.style.setProperty('--card-accent', subj.color || '#2563EB');
    grid.append(card);
  }
  mainSlot.replaceChildren(hero, grid);
}
