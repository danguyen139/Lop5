/**
 * Pure HTML/CSS interactive Mindmap view with branch collapse and cloze keyword mode.
 */

import { createIcon, el, makeButton } from './ui-helpers.js';

const BRANCH_COLORS = ['#DC2626', '#0284C7', '#15803D', '#7C3AED', '#C2410C', '#0D9488'];

export function createMindmapController() {
  let clozeMode = false;
  const collapsed = new Set();
  const revealed = new Set();

  function collectParentIds(nodes, out = []) {
    for (const node of nodes || []) {
      if (node.children?.length) {
        out.push(node.id);
        collectParentIds(node.children, out);
      }
    }
    return out;
  }

  function renderNode(node, branchColor) {
    const li = el('li');
    li.style.setProperty('--branch-color', branchColor);
    const hasChildren = Array.isArray(node.children) && node.children.length > 0;
    if (hasChildren && collapsed.has(node.id)) li.classList.add('mm-collapsed');

    const card = el('div', { className: 'mm-node' });
    const head = el('div', { className: 'mm-node__head' }, el('span', { className: 'mm-node__label', textContent: node.label }));

    if (hasChildren) {
      const isClosed = collapsed.has(node.id);
      const toggle = el('button', {
        type: 'button',
        className: 'mm-toggle',
        'aria-expanded': String(!isClosed),
        'aria-label': `${isClosed ? 'Mở rộng' : 'Thu gọn'} nhánh ${node.label}`,
        onClick: () => {
          if (collapsed.has(node.id)) collapsed.delete(node.id);
          else collapsed.add(node.id);
          const nowClosed = collapsed.has(node.id);
          li.classList.toggle('mm-collapsed', nowClosed);
          toggle.setAttribute('aria-expanded', String(!nowClosed));
          toggle.setAttribute('aria-label', `${nowClosed ? 'Mở rộng' : 'Thu gọn'} nhánh ${node.label}`);
          toggle.replaceChildren(createIcon(nowClosed ? 'expand' : 'collapse'));
        },
      }, createIcon(isClosed ? 'expand' : 'collapse'));
      head.append(toggle);
    }

    card.append(head);
    if (node.note) card.append(el('div', { className: 'mm-node__note', textContent: node.note }));

    if (Array.isArray(node.keywords) && node.keywords.length > 0) {
      const kwWrap = el('div', { className: 'mm-keywords' });
      node.keywords.forEach((kw, idx) => {
        if (!clozeMode) {
          kwWrap.append(el('span', { className: 'mm-tag', textContent: kw }));
          return;
        }
        const key = `${node.id}::${idx}`;
        const isShown = revealed.has(key);
        const btn = el('button', {
          type: 'button',
          className: 'mm-cloze',
          'aria-pressed': String(isShown),
          'aria-label': isShown ? `Ẩn từ khóa ${kw}` : 'Chạm để hiện từ khóa',
          textContent: isShown ? kw : 'Chạm để mở',
          onClick: () => {
            if (revealed.has(key)) revealed.delete(key);
            else revealed.add(key);
            const shown = revealed.has(key);
            btn.setAttribute('aria-pressed', String(shown));
            btn.textContent = shown ? kw : 'Chạm để mở';
            btn.setAttribute('aria-label', shown ? `Ẩn từ khóa ${kw}` : 'Chạm để hiện từ khóa');
          },
        });
        kwWrap.append(btn);
      });
      card.append(kwWrap);
    }

    li.append(card);
    if (hasChildren) {
      const childList = el('ul', { className: 'mm-tree' });
      for (const child of node.children) childList.append(renderNode(child, branchColor));
      li.append(childList);
    }
    return li;
  }

  function render(container, { lessons, mindmaps, activeLessonId, onSelectLesson }) {
    const shell = el('div', { className: 'mm-shell' });
    const lesson = lessons.find((l) => l.id === activeLessonId) || lessons[0];
    const mm = mindmaps[lesson.id];

    const strip = el('div', { className: 'lesson-strip', role: 'group', 'aria-label': 'Chọn bài học Mindmap' });
    for (const item of lessons) {
      const pill = el('button', {
        type: 'button',
        className: 'lesson-pill',
        'aria-pressed': String(item.id === lesson.id),
        onClick: () => onSelectLesson(item.id),
      }, el('span', { className: 'lesson-pill__dot' }), el('span', { textContent: `Bài ${item.number}: ${item.shortTitle}` }));
      pill.style.setProperty('--pill-color', item.color);
      strip.append(pill);
    }

    const rerender = () => render(container, { lessons, mindmaps, activeLessonId: lesson.id, onSelectLesson });
    const toolbar = el('div', { className: 'mm-toolbar' },
      el('div', { className: 'mm-toolbar__group' },
        makeButton('Mở rộng', {
          iconName: 'expand',
          className: 'btn btn--compact',
          onClick: () => {
            for (const id of collectParentIds(mm.branches)) collapsed.delete(id);
            rerender();
          },
        }),
        makeButton('Thu gọn', {
          iconName: 'collapse',
          className: 'btn btn--compact',
          onClick: () => {
            for (const id of collectParentIds(mm.branches)) collapsed.add(id);
            rerender();
          },
        })
      ),
      makeButton(clozeMode ? 'Đang che từ khóa' : 'Che từ khóa', {
        iconName: clozeMode ? 'eyeOff' : 'eye',
        className: clozeMode ? 'btn btn--compact btn--active' : 'btn btn--compact btn--soft',
        ariaPressed: clozeMode,
        onClick: () => {
          clozeMode = !clozeMode;
          revealed.clear();
          rerender();
        },
      })
    );

    const viewport = el('div', { className: 'mm-viewport' });
    const wrap = el('div', { className: 'mm-horizontal-wrap' });
    const root = el('div', { className: 'mm-root', textContent: mm.title });
    root.style.setProperty('--lesson-color', mm.color || lesson.color);

    const tree = el('ul', { className: 'mm-tree' });
    mm.branches.forEach((branch, idx) => {
      const branchColor = BRANCH_COLORS[idx % BRANCH_COLORS.length] || mm.color || lesson.color;
      tree.append(renderNode(branch, branchColor));
    });

    wrap.append(root, tree);
    viewport.append(wrap);
    shell.append(strip, toolbar, viewport);
    container.replaceChildren(shell);
  }

  return { render };
}
