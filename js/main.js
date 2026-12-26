/**
 * Main application coordinator: Subject Picker, Workspace Tabs, live Mastery stats,
 * and native <dialog> Reset & Backup/Restore wiring.
 */

import { loadSubjects, loadSubjectBundle } from './data-loader.js';
import { loadProgress, recordAnswer, computeStats, resetSubjectProgress, importProgressJson } from './storage-service.js';
import { renderHeader, renderHome } from './home-view.js';
import { createMindmapController } from './mindmap-view.js';
import { createMcqController } from './mcq-view.js';
import { createEssayController } from './essay-view.js';
import { renderStatsBar } from './stats-bar-view.js';
import { openResetDialog, openBackupDialog } from './backup-modal-view.js';
import { initAmbientEffect, setAmbientScene } from './ambient-effect.js';
import { initAnswerEffects } from './answer-effects.js';
import { initCatsEffect, setCatsStudying } from './cats-effect.js';
import { createIcon, el } from './ui-helpers.js';

const headerSlot = document.getElementById('app-header');
const mainSlot = document.getElementById('app');

const state = {
  subjects: [],
  progress: loadProgress(),
  bundle: null,
  activeTab: 'mindmap',
  activeLessonId: null,
  statsFilterLessonId: 'all',
  mindmap: createMindmapController(),
};

const TABS = [
  { id: 'mindmap', label: 'Mindmap', ariaLabel: 'Sơ đồ Mindmap', icon: 'map' },
  { id: 'mcq', label: 'Trắc nghiệm', icon: 'list' },
  { id: 'essay', label: 'Tự luận', icon: 'pen' },
];

function showHome() {
  state.bundle = null;
  setAmbientScene('home');
  setCatsStudying(false);
  renderHeader(headerSlot, { bundle: null });
  renderHome(mainSlot, { subjects: state.subjects, progress: state.progress, onOpenSubject: openSubject });
}

async function openSubject(subj) {
  mainSlot.replaceChildren(el('div', { className: 'placeholder-card', textContent: `Đang tải môn ${subj.name}...` }));
  try {
    state.bundle = await loadSubjectBundle(subj);
    state.activeLessonId = state.bundle.lessons[0]?.id ?? null;
    state.statsFilterLessonId = 'all';
    state.activeTab = 'mindmap';
    renderWorkspace();
  } catch (err) {
    mainSlot.replaceChildren(el('div', { className: 'error-banner', textContent: err.message }));
  }
}

function renderWorkspace() {
  setAmbientScene('study');
  setCatsStudying(true);
  renderHeader(headerSlot, { bundle: state.bundle, onBackHome: showHome });
  const statsContainer = el('div');
  const tablist = el('div', { className: 'tablist', role: 'tablist', 'aria-label': 'Chế độ học' });
  const panels = {};
  let mcqCtrl = null;
  let essayCtrl = null;

  function refreshStats() {
    const stats = computeStats(state.bundle.questions, state.progress, { lessonId: state.statsFilterLessonId });
    renderStatsBar(statsContainer, {
      stats,
      lessons: state.bundle.lessons,
      filterLessonId: state.statsFilterLessonId,
      onFilterChange: (val) => { state.statsFilterLessonId = val; refreshStats(); },
      onResetClick: () => openResetDialog({
        subjectName: state.bundle.subject.name,
        onConfirm: () => {
          state.progress = resetSubjectProgress(state.progress, state.bundle.questions.map((q) => q.id));
          refreshStats();
          mcqCtrl?.sync();
          essayCtrl?.sync();
        },
      }),
      onBackupClick: () => openBackupDialog({
        progress: state.progress,
        onImport: (text) => {
          state.progress = importProgressJson(text);
          refreshStats();
          mcqCtrl?.sync();
          essayCtrl?.sync();
        },
      }),
    });
  }

  function handleAnswer(questionId, status) {
    state.progress = recordAnswer(state.progress, questionId, status);
    refreshStats();
  }

  function activateTab(tabId, moveFocus = false) {
    state.activeTab = tabId;
    for (const btn of tablist.querySelectorAll('[role="tab"]')) {
      const selected = btn.dataset.tab === tabId;
      btn.setAttribute('aria-selected', String(selected));
      btn.tabIndex = selected ? 0 : -1;
      if (selected && moveFocus) btn.focus();
    }
    for (const [id, panel] of Object.entries(panels)) panel.hidden = id !== tabId;
    if (tabId === 'mindmap') {
      state.mindmap.render(panels.mindmap, {
        lessons: state.bundle.lessons,
        mindmaps: state.bundle.mindmaps,
        activeLessonId: state.activeLessonId,
        onSelectLesson: (lid) => { state.activeLessonId = lid; activateTab('mindmap'); },
      });
    }
  }

  TABS.forEach((tab, idx) => {
    const btn = el('button', {
      type: 'button',
      id: `tab-${tab.id}`,
      className: 'tab-btn',
      role: 'tab',
      'data-tab': tab.id,
      'aria-label': tab.ariaLabel || undefined,
      'aria-selected': String(tab.id === state.activeTab),
      tabindex: tab.id === state.activeTab ? '0' : '-1',
      onClick: () => activateTab(tab.id),
      onKeydown: (e) => {
        if (e.key === 'ArrowRight') { e.preventDefault(); activateTab(TABS[(idx + 1) % TABS.length].id, true); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); activateTab(TABS[(idx - 1 + TABS.length) % TABS.length].id, true); }
      },
    }, createIcon(tab.icon), el('span', { textContent: tab.label }));
    tablist.append(btn);
    panels[tab.id] = el('div', {
      className: 'panel-wrap',
      role: 'tabpanel',
      'aria-labelledby': `tab-${tab.id}`,
      hidden: tab.id !== state.activeTab,
    });
  });

  mcqCtrl = createMcqController(panels.mcq, {
    lessons: state.bundle.lessons,
    questions: state.bundle.questions,
    getProgress: () => state.progress,
    onAnswer: handleAnswer,
  });
  essayCtrl = createEssayController(panels.essay, {
    lessons: state.bundle.lessons,
    questions: state.bundle.questions,
    getProgress: () => state.progress,
    onAnswer: handleAnswer,
  });

  mainSlot.replaceChildren(statsContainer, el('div', { className: 'panel-wrap' }, tablist, panels.mindmap, panels.mcq, panels.essay));
  refreshStats();
  activateTab(state.activeTab);
}

async function init() {
  try {
    state.subjects = await loadSubjects();
    showHome();
  } catch (err) {
    renderHeader(headerSlot, { bundle: null });
    mainSlot.replaceChildren(el('div', { className: 'error-banner', textContent: err.message }));
  }
}

initAmbientEffect();
initCatsEffect();
initAnswerEffects();
init();
