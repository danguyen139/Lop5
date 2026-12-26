/**
 * Derived stats bar view (`Đã học`, `Đúng`, `Sai`, `Tỷ lệ đúng %`)
 * plus lesson filter, Backup/Restore trigger, and Reset trigger.
 */

import { createIcon, el, makeButton } from './ui-helpers.js';

function makeStatCard(label, value, { variant = '', iconName } = {}) {
  const lbl = el('span', { className: 'stat-card__label' });
  if (iconName) lbl.append(createIcon(iconName));
  lbl.append(el('span', { textContent: label }));
  const val = el('span', { className: 'stat-card__value tabular-nums', textContent: value });
  return el('div', { className: `stat-card ${variant}`.trim() }, lbl, val);
}

export function renderStatsBar(container, { stats, lessons, filterLessonId, onFilterChange, onResetClick, onBackupClick }) {
  const selectId = 'stats-lesson-filter';
  const select = el('select', {
    id: selectId,
    className: 'select-input',
    onChange: (e) => onFilterChange(e.target.value),
  });
  select.append(el('option', { value: 'all', textContent: `Tất cả ${lessons.length} bài`, selected: filterLessonId === 'all' }));
  for (const lesson of lessons) {
    select.append(
      el('option', {
        value: lesson.id,
        textContent: `Bài ${lesson.number}: ${lesson.shortTitle}`,
        selected: filterLessonId === lesson.id,
      })
    );
  }

  const controls = el('div', { className: 'stats-controls' },
    el('div', { className: 'field-group' },
      el('label', { className: 'field-label', for: selectId, textContent: 'Thống kê theo bài học' }),
      select
    ),
    el('div', { className: 'stats-actions' },
      makeButton('Sao lưu', { iconName: 'backup', className: 'btn btn--soft', onClick: onBackupClick }),
      makeButton('Reset', { iconName: 'reset', className: 'btn btn--danger-ghost', onClick: onResetClick })
    )
  );

  const accuracyText = stats.studied === 0 ? '—' : `${stats.accuracy}%`;
  const grid = el('div', { className: 'stats-grid' },
    makeStatCard('Đã học', `${stats.studied}/${stats.total}`, { iconName: 'target' }),
    makeStatCard('Đúng', String(stats.correct), { variant: 'stat-card--ok', iconName: 'check' }),
    makeStatCard('Sai', String(stats.wrong), { variant: 'stat-card--err', iconName: 'x' }),
    makeStatCard('Tỷ lệ đúng', accuracyText, { iconName: 'list' })
  );

  const live = el('p', {
    className: 'visually-hidden',
    'aria-live': 'polite',
    textContent: `Đã học ${stats.studied} trên ${stats.total} câu, đúng ${stats.correct}, sai ${stats.wrong}, tỷ lệ ${accuracyText}.`,
  });

  container.replaceChildren(el('section', { className: 'stats-shell', 'aria-label': 'Thống kê học tập' }, controls, grid, live));
}
