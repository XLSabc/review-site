(() => {
  'use strict';

  const SUBJECTS = Object.freeze({
    gaocheng: {
      name: '高程 B',
      tabName: '高程 B',
      source: 'subjects/gaocheng/index.html',
      storageKey: 'gc1111v1',
      total: 44,
      docTitle: '高程 B · 拾阶',
      masteryLabel: '专题掌握',
      showFavorites: true,
    },
    gaoshu: {
      name: '高等数学（上）',
      tabName: '高数上',
      source: 'subjects/gaoshu/index.html',
      storageKey: 'calculus.studio.1',
      total: 4797,
      docTitle: '高等数学（上） · 拾阶',
      masteryLabel: '已掌握',
      showFavorites: true,
    },
    physics: {
      name: '大学物理',
      tabName: '大物',
      source: 'subjects/physics/index.html',
      storageKey: 'tj95-v3',
      checkboxPrefix: 'tjphys-v2-',
      total: 49,
      docTitle: '大学物理 · 拾阶',
      masteryLabel: '公式掌握',
      showFavorites: false,
    },
  });
  const SUBJECT_KEYS = ['gaocheng', 'gaoshu', 'physics'];
  const HOME_TITLE = '拾阶 · 期末复习';
  const PREFERENCES_KEY = 'reviewhub.prefs.v1';
  const MAX_RESULTS = 40;
  const PHYSICS_QUIZ_TOTAL = 770;
  const GAOCHENG_CHAPTERS = {
    ch1: '第 1 章 程序入门', ch2: '第 2 章 表达式', ch3: '第 3 章 控制结构',
    ch4: '第 4 章 数组与字符串', ch5: '第 5 章 指针', ch6: '第 6 章 函数',
    ch7: '第 7 章 结构与链表', ch8: '第 8 章 文件', ch9: '第 9 章 面向对象',
  };
  const GAOSHU_SECTIONS = ['解题方法', '必背清单', '快速复习', '分层题库', '冲刺专项', '模拟考试', '精选题库', '概念单选', '新增专题', '66000精选'];
  const PHYSICS_SECTIONS = {
    top: '复习首页', s0: '01 质点运动学', s1: '02 动力学基本定律', s2: '03 刚体运动',
    s3: '04 振动与波动', s4: '09 热力学基础', s5: '10 气体动理论', s6: '13 狭义相对论',
    s7: 'A 基础自测', s8: 'B 综合限时', s9: 'C 冲刺训练', quiz: '专项训练', wrong: '错题重练',
  };
  const ARCHIVE_VERSION = 2;

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const formatNumber = value => Number(value).toLocaleString('en-US');
  const escapeRegExp = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const escapeHtml = value => String(value).replace(/[&<>"']/g, ch => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
  ));
  const clip = (value, limit) => {
    const text = String(value || '');
    return text.length > limit ? text.slice(0, limit - 1).trimEnd() + '…' : text;
  };

  const dom = {
    home: $('#main-content'),
    stage: $('#stage'),
    heroContinue: $('#hero-continue'),
    heroContinueLabel: $('#hero-continue-label'),
    heroProgress: $('#hero-progress'),
    today: $('#today'),
    searchDialog: $('#search-dialog'),
    searchInput: $('#global-search'),
    searchHints: $('#search-hints'),
    searchResults: $('#search-results'),
    searchCount: $('#search-count'),
    searchTotal: $('#search-total'),
    archiveDialog: $('#archive-dialog'),
    archiveSummary: $('#archive-summary'),
    archiveStatus: $('#archive-status'),
    exportRecords: $('#export-records'),
    importRecords: $('#import-records'),
    importFile: $('#import-file'),
  };

  const frameEls = {};
  const started = { gaocheng: false, gaoshu: false, physics: false };
  const ready = { gaocheng: false, gaoshu: false, physics: false };
  const pendingTarget = { gaocheng: '', gaoshu: '', physics: '' };
  const lastInner = { gaocheng: '', gaoshu: '', physics: '' };
  const stats = {
    gaocheng: { mastered: 0, favorites: 0, last: '', percent: 0, hasProgress: false, quizAnswered: 0, quizWrong: 0, paperActivity: 0 },
    gaoshu: { mastered: 0, favorites: 0, last: '', percent: 0, hasProgress: false, quizAnswered: 0, quizWrong: 0, paperActivity: 0 },
    physics: { mastered: 0, favorites: 0, last: '', percent: 0, hasProgress: false, quizAnswered: 0, quizWrong: 0, paperActivity: 0 },
  };
  const navStateButtons = $$('.side-link[data-nav], .mobile-nav button[data-nav]');

  let active = 'home';
  let homeScroll = 0;
  let indexMaps = { gaocheng: new Map(), gaoshu: new Map(), physics: new Map() };
  let searchData = null;
  let currentFilter = 'all';
  let searchTimer = 0;

  // ------------------------------------------------------------------
  // Storage / learning statistics
  // ------------------------------------------------------------------
  function readPreferences() {
    try {
      const value = JSON.parse(localStorage.getItem(PREFERENCES_KEY) || '{}');
      return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
    } catch {
      return {};
    }
  }

  function rememberLocation(subject, target) {
    const value = target || '';
    try {
      const prefs = readPreferences();
      if (!prefs.lastTargets || typeof prefs.lastTargets !== 'object' || Array.isArray(prefs.lastTargets)) prefs.lastTargets = {};
      if (prefs.lastSubject === subject && prefs.lastTargets[subject] === value) return;
      prefs.lastSubject = subject;
      prefs.lastTargets[subject] = value;
      localStorage.setItem(PREFERENCES_KEY, JSON.stringify(prefs));
    } catch {
      // Preferences are a convenience; the subject pages still keep their own progress.
    }
  }

  function preferredTarget(subject) {
    const prefs = readPreferences();
    const targets = prefs.lastTargets;
    if (targets && typeof targets === 'object' && !Array.isArray(targets) && typeof targets[subject] === 'string') return targets[subject];
    return '';
  }

  function readPhysicsCheckboxes() {
    const checked = [];
    try {
      const prefix = SUBJECTS.physics.checkboxPrefix;
      for (let i = 0; i < localStorage.length; i += 1) {
        const key = localStorage.key(i);
        if (!key || !key.startsWith(prefix)) continue;
        if (localStorage.getItem(key) !== '1') continue;
        const index = Number(key.slice(prefix.length));
        if (Number.isInteger(index) && index >= 0) checked.push(index);
      }
    } catch {
      // Blocked storage simply looks like an empty checklist.
    }
    return Array.from(new Set(checked)).sort((a, b) => a - b);
  }

  function readStoredState(key) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return null;
      const value = JSON.parse(raw);
      return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
    } catch {
      return null;
    }
  }

  function refreshStats() {
    for (const subject of SUBJECT_KEYS) {
      const meta = SUBJECTS[subject];
      const state = readStoredState(meta.storageKey) || {};
      let mastered = 0;
      let favorites = 0;
      let last = typeof state.last === 'string' ? state.last : '';
      let quizAnswered = 0;
      let quizWrong = 0;
      let paperActivity = 0;

      if (subject === 'gaocheng') {
        const done = Array.isArray(state.done)
          ? new Set(state.done.filter(value => typeof value === 'string'))
          : new Set();
        const pins = Array.isArray(state.pins)
          ? new Set(state.pins.filter(value => typeof value === 'string'))
          : new Set();
        mastered = done.size;
        favorites = pins.size;
      } else if (subject === 'gaoshu') {
        for (const [key, value] of Object.entries(state)) {
          if (!value) continue;
          if (/^d\d+-\d+(?:-\d+)?$/.test(key)) mastered += 1;
          else if (/^f\d+-\d+(?:-\d+)?$/.test(key)) favorites += 1;
        }
      } else {
        mastered = readPhysicsCheckboxes().length;
        last = '';
        if (state.ans && typeof state.ans === 'object' && !Array.isArray(state.ans)) quizAnswered = Object.keys(state.ans).length;
        if (state.bad && typeof state.bad === 'object' && !Array.isArray(state.bad)) quizWrong = Object.keys(state.bad).length;
        if (state.paper && typeof state.paper === 'object' && !Array.isArray(state.paper)) {
          for (const paper of Object.values(state.paper)) {
            if (!paper || typeof paper !== 'object') continue;
            const choiceCount = paper.choice && typeof paper.choice === 'object' ? Object.keys(paper.choice).length : 0;
            const marksCount = paper.marks && typeof paper.marks === 'object' ? Object.keys(paper.marks).length : 0;
            const begun = Boolean(paper.submitted || paper.until) || choiceCount > 0 || marksCount > 0 || (typeof paper.remain === 'number' && paper.remain !== 5400);
            if (begun) paperActivity += 1;
          }
        }
      }

      mastered = Math.max(0, Math.min(meta.total, mastered));
      const percent = meta.total ? Math.round((mastered / meta.total) * 100) : 0;
      stats[subject] = {
        mastered,
        favorites,
        last,
        percent,
        hasProgress: mastered > 0 || favorites > 0 || Boolean(last) || quizAnswered > 0 || paperActivity > 0,
        quizAnswered,
        quizWrong,
        paperActivity,
      };
    }
  }

  function prepareIndex() {
    const source = window.STUDY_INDEX;
    if (!source || !source.entries || typeof source.entries !== 'object') return false;
    indexMaps = { gaocheng: new Map(), gaoshu: new Map(), physics: new Map() };
    searchData = [];
    for (const subject of SUBJECT_KEYS) {
      const rows = Array.isArray(source.entries[subject]) ? source.entries[subject] : [];
      for (const row of rows) {
        if (!Array.isArray(row) || row.length < 4) continue;
        const id = row[0];
        const title = String(row[1] || '');
        const category = String(row[2] || '');
        const text = String(row[3] || '');
        const target = String(row[4] || id);
        indexMaps[subject].set(id, { title, category });
        searchData.push({
          subject,
          id,
          target,
          title,
          category,
          text,
          titleLower: title.toLowerCase(),
          categoryLower: category.toLowerCase(),
          haystack: (title + ' ' + category + ' ' + text).toLowerCase(),
        });
      }
    }
    if (dom.searchTotal) {
      dom.searchTotal.textContent = '全文索引 · ' + formatNumber(searchData.length) + ' 条';
    }
    return true;
  }

  function resolveTitle(subject, id) {
    if (subject === 'physics') {
      if (PHYSICS_SECTIONS[id]) return PHYSICS_SECTIONS[id];
      const quizMatch = /^quiz-(\d+)$/.exec(id);
      if (quizMatch) return '专项训练 · 第 ' + (Number(quizMatch[1]) + 1) + ' 题';
      return '';
    }
    const entry = indexMaps[subject] && indexMaps[subject].get(id);
    if (subject === 'gaoshu' && entry) {
      // For a question, the category (section / topic / number) is a cleaner
      // "last visited" label than a rendered formula.
      if (/^\d+-\d+-\d+$/.test(id) && entry.category) return entry.category;
      if (entry.title) return entry.title;
    }
    if (subject === 'gaocheng' && entry && entry.title) return entry.title;
    if (subject === 'gaocheng') {
      if (GAOCHENG_CHAPTERS[id]) return GAOCHENG_CHAPTERS[id];
      return '';
    }
    if (subject === 'gaoshu') {
      const match = /^(\d+)-(\d+)/.exec(id);
      if (match) {
        const sectionIndex = Number(match[1]);
        const topicIndex = Number(match[2]);
        let label = GAOSHU_SECTIONS[sectionIndex] || '';
        if (sectionIndex === 5 && topicIndex < 26) {
          label += ' · 试卷 ' + String.fromCharCode(65 + topicIndex);
        }
        return label;
      }
    }
    return '';
  }

  function targetForSubject(subject) {
    const pref = preferredTarget(subject);
    return stats[subject].last || pref || '';
  }

  function lastLineFor(subject) {
    const stat = stats[subject];
    const lastLocation = subject === 'physics' ? (preferredTarget(subject) || stat.last) : (stat.last || preferredTarget(subject));
    if (stat.hasProgress && lastLocation) {
      const title = resolveTitle(subject, lastLocation);
      if (title) return '上次：' + title;
    }
    if (subject === 'physics' && stat.hasProgress) {
      if (stat.quizAnswered > 0) return '专项已答 ' + stat.quizAnswered + ' / ' + PHYSICS_QUIZ_TOTAL + ' · 待重练 ' + stat.quizWrong;
      if (stat.paperActivity > 0) return '模拟卷已有作答记录';
    }
    if (stat.hasProgress) return '已有学习进度，继续巩固';
    return '还没有学习记录';
  }

  function resumeTarget() {
    const prefs = readPreferences();
    const preferred = prefs.lastSubject;
    if (preferred && SUBJECTS[preferred] && stats[preferred].hasProgress) {
      return { subject: preferred, target: targetForSubject(preferred) };
    }
    const first = SUBJECT_KEYS.find(subject => stats[subject].hasProgress);
    return first ? { subject: first, target: targetForSubject(first) } : null;
  }

  // ------------------------------------------------------------------
  // Home rendering
  // ------------------------------------------------------------------
  function renderHeroProgress() {
    if (!dom.heroProgress) return;
    dom.heroProgress.innerHTML = SUBJECT_KEYS.map(subject => {
      const meta = SUBJECTS[subject];
      const stat = stats[subject];
      return `
        <button class="hero-progress-row" type="button" data-resume="${subject}" aria-label="打开${escapeHtml(meta.name)}，已掌握 ${stat.mastered} / ${meta.total}">
          <span class="hero-progress-top">
            <b>${escapeHtml(meta.name)}</b>
            <span>${stat.mastered} <i>/ ${formatNumber(meta.total)}</i></span>
          </span>
          <span class="bar" role="progressbar" aria-label="${escapeHtml(meta.name)}掌握进度" aria-valuemin="0" aria-valuemax="${meta.total}" aria-valuenow="${stat.mastered}"><span style="width:${stat.percent}%"></span></span>
        </button>
      `;
    }).join('');
  }

  function renderCardStats() {
    for (const subject of SUBJECT_KEYS) {
      const meta = SUBJECTS[subject];
      const stat = stats[subject];
      const count = $(`[data-card-progress="${subject}"]`);
      const bar = $(`[data-card-bar="${subject}"]`);
      const last = $(`[data-card-last="${subject}"]`);
      if (count) count.textContent = `${stat.mastered} / ${formatNumber(meta.total)}`;
      if (bar) {
        bar.setAttribute('aria-valuenow', String(stat.mastered));
        const fill = bar.querySelector('span');
        if (fill) fill.style.width = stat.percent + '%';
      }
      if (last) last.textContent = lastLineFor(subject);
      const side = $(`[data-side-progress="${subject}"]`);
      if (side) side.textContent = stat.percent + '%';
    }
  }

  function updateHeroContinue() {
    if (!dom.heroContinue || !dom.heroContinueLabel) return;
    const resume = resumeTarget();
    if (resume) {
      dom.heroContinue.dataset.resumeSubject = resume.subject;
      dom.heroContinue.dataset.resumeTarget = resume.target;
      dom.heroContinueLabel.textContent = '继续：' + SUBJECTS[resume.subject].tabName;
      dom.heroContinue.setAttribute('aria-label', '继续复习' + SUBJECTS[resume.subject].name);
    } else {
      delete dom.heroContinue.dataset.resumeSubject;
      delete dom.heroContinue.dataset.resumeTarget;
      dom.heroContinueLabel.textContent = '开始第一轮复习';
      dom.heroContinue.setAttribute('aria-label', '开始第一轮复习，选择科目');
    }
  }

  function refreshAll() {
    refreshStats();
    renderHeroProgress();
    renderCardStats();
    updateHeroContinue();
    if (dom.archiveDialog && dom.archiveDialog.open) renderArchiveSummary();
  }

  // ------------------------------------------------------------------
  // Subject frames and app routing
  // ------------------------------------------------------------------
  function setupFrames() {
    for (const frame of $$('.stage iframe[data-subject]')) {
      const subject = frame.dataset.subject;
      if (!SUBJECTS[subject]) continue;
      frameEls[subject] = frame;
      frame.addEventListener('load', () => onFrameLoad(subject));
    }
  }

  function decodeHash(hash) {
    const raw = String(hash || '').replace(/^#/, '');
    try {
      return decodeURIComponent(raw);
    } catch {
      return raw;
    }
  }

  function getInner(subject) {
    if (!ready[subject]) return pendingTarget[subject] || '';
    try {
      return decodeHash(frameEls[subject].contentWindow.location.hash);
    } catch {
      return lastInner[subject] || '';
    }
  }

  function loadFrame(subject, target) {
    started[subject] = true;
    ready[subject] = false;
    pendingTarget[subject] = target || '';
    lastInner[subject] = target || '';
    frameEls[subject].src = SUBJECTS[subject].source + (target ? '#' + target : '');
  }

  function setInner(subject, target) {
    pendingTarget[subject] = target;
    lastInner[subject] = target;
    if (!ready[subject]) return;
    let win;
    try {
      win = frameEls[subject].contentWindow;
      if (!win) throw new Error('no frame window');
    } catch {
      loadFrame(subject, target);
      return;
    }
    try {
      const current = getInner(subject);
      if (current === target) return;
      win.location.hash = target || '';
    } catch {
      loadFrame(subject, target);
    }
  }

  function onInnerHash(subject) {
    const target = getInner(subject);
    pendingTarget[subject] = target;
    lastInner[subject] = target;
    rememberLocation(subject, target);
    if (active === subject) {
      const hash = makeHash(subject, target);
      if (location.hash !== hash) {
        try { history.replaceState(null, '', hash); } catch {}
      }
    }
  }

  function onFrameLoad(subject) {
    if (!started[subject]) return;
    const frame = frameEls[subject];
    try {
      if (!frame.contentWindow || frame.contentWindow.location.href === 'about:blank') return;
    } catch {
      return;
    }
    ready[subject] = true;
    try {
      frame.contentWindow.addEventListener('hashchange', () => onInnerHash(subject));
    } catch {
      // file:// iframes can be opaque in some browsers; the subject still works.
    }
    const actual = getInner(subject);
    const wanted = pendingTarget[subject];
    if (wanted && wanted !== actual) {
      setInner(subject, wanted);
      lastInner[subject] = wanted;
    } else {
      pendingTarget[subject] = actual;
      lastInner[subject] = actual;
    }
    if (active === subject) {
      dom.stage.classList.remove('is-loading');
      const target = pendingTarget[subject] || '';
      const hash = makeHash(subject, target);
      if (location.hash !== hash) {
        try { history.replaceState(null, '', hash); } catch {}
      }
    }
  }

  function makeHash(subject, target) {
    if (!subject) return '#/';
    return '#/' + subject + (target ? '/' + encodeURIComponent(target) : '');
  }

  function updateOuterHash(subject, target, method) {
    const hash = makeHash(subject, target);
    if (location.hash === hash) return;
    try {
      if (method === 'push') history.pushState(null, '', hash);
      else history.replaceState(null, '', hash);
    } catch {
      location.hash = hash;
    }
  }

  function markActiveNav(view) {
    for (const button of navStateButtons) {
      const isActive = button.dataset.nav === view;
      button.classList.toggle('is-active', isActive);
      if (isActive) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    }
  }

  function focusActiveNav() {
    const candidates = $$('.side-link[data-nav].is-active, .mobile-nav button[data-nav].is-active');
    const visible = candidates.find(element => element.getClientRects().length > 0);
    if (visible) visible.focus({ preventScroll: true });
  }

  function openSubject(subject, target = '', options = {}) {
    const meta = SUBJECTS[subject];
    if (!meta) return;
    if (active === 'home') homeScroll = dom.home.scrollTop;
    active = subject;
    dom.home.hidden = true;
    dom.stage.hidden = false;
    for (const key of SUBJECT_KEYS) frameEls[key].hidden = key !== subject;

    if (!started[subject]) loadFrame(subject, target || '');
    else if (target) setInner(subject, target);

    const actual = target || (started[subject] ? getInner(subject) : '');
    pendingTarget[subject] = actual;
    lastInner[subject] = actual;
    rememberLocation(subject, actual);
    dom.stage.classList.toggle('is-loading', !ready[subject]);
    markActiveNav(subject);
    document.title = meta.docTitle;

    if (options.push) updateOuterHash(subject, actual, 'push');
    else if (options.replace) updateOuterHash(subject, actual, 'replace');
    if (options.focus) focusActiveNav();
  }

  function showHome(options = {}) {
    active = 'home';
    for (const subject of SUBJECT_KEYS) frameEls[subject].hidden = true;
    dom.stage.hidden = true;
    dom.stage.classList.remove('is-loading');
    dom.home.hidden = false;
    markActiveNav('home');
    document.title = HOME_TITLE;
    refreshAll();
    if (options.push) updateOuterHash(null, '', 'push');
    else if (options.replace) updateOuterHash(null, '', 'replace');
    if (options.restore) {
      requestAnimationFrame(() => { dom.home.scrollTop = homeScroll; });
    } else {
      dom.home.scrollTop = 0;
    }
    if (options.focus) focusActiveNav();
  }

  function parseRoute() {
    const raw = location.hash || '';
    if (!raw || raw === '#' || raw === '#/') return { view: 'home' };
    if (!raw.startsWith('#/')) return { view: 'home', invalid: true };
    const body = raw.slice(2);
    const slash = body.indexOf('/');
    const subject = slash === -1 ? body : body.slice(0, slash);
    if (!SUBJECTS[subject]) return { view: 'home', invalid: true };
    const encodedTarget = slash === -1 ? '' : body.slice(slash + 1);
    let target = '';
    try { target = decodeURIComponent(encodedTarget); } catch { target = encodedTarget; }
    return { view: subject, target };
  }

  function applyLocation() {
    const route = parseRoute();
    if (route.invalid) {
      try { history.replaceState(null, '', '#/'); } catch { location.hash = '#/'; }
      showHome({ restore: false });
      return;
    }
    if (route.view === 'home') {
      showHome({ restore: true });
      if (!location.hash) {
        try { history.replaceState(null, '', '#/'); } catch {}
      }
      return;
    }
    if (active === route.view) {
      const current = getInner(route.view);
      if (current !== route.target) setInner(route.view, route.target);
      return;
    }
    openSubject(route.view, route.target, { push: false, focus: false });
  }

  function handleNavClick(nav, target) {
    if (nav === 'home') {
      if (active === 'home') {
        dom.home.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        showHome({ push: true, restore: true, focus: true });
      }
      return;
    }
    if (!SUBJECTS[nav]) return;
    openSubject(nav, target || '', { push: true, focus: true });
  }

  // ------------------------------------------------------------------
  // Search
  // ------------------------------------------------------------------
  function setModalOpenClass() {
    const anyOpen = (dom.searchDialog && dom.searchDialog.open) || (dom.archiveDialog && dom.archiveDialog.open);
    document.body.classList.toggle('modal-open', Boolean(anyOpen));
  }

  function openSearch() {
    if (!dom.searchDialog || dom.archiveDialog.open) return;
    if (dom.searchDialog.open) {
      dom.searchInput.focus();
      return;
    }
    dom.searchDialog.showModal();
    document.body.classList.add('modal-open');
    requestAnimationFrame(() => {
      dom.searchInput.focus();
      if (dom.searchInput.value.trim()) dom.searchInput.select();
    });
  }

  function closeSearch() {
    if (dom.searchDialog && dom.searchDialog.open) dom.searchDialog.close();
  }

  function updateSearchHints(show) {
    if (dom.searchHints) dom.searchHints.hidden = !show;
    if (dom.searchResults) dom.searchResults.hidden = show;
  }

  function searchSnippet(text, terms, limit) {
    const value = String(text || '');
    if (!value) return '';
    const lower = value.toLowerCase();
    let position = -1;
    for (const term of terms) {
      const found = lower.indexOf(term);
      if (found !== -1 && (position === -1 || found < position)) position = found;
    }
    if (position === -1) return clip(value, limit);
    const start = Math.max(0, position - 42);
    const end = Math.min(value.length, start + limit);
    return (start > 0 ? '…' : '') + value.slice(start, end) + (end < value.length ? '…' : '');
  }

  function highlight(text, terms) {
    const value = String(text || '');
    if (!terms.length) return escapeHtml(value);
    const expression = new RegExp(terms.map(escapeRegExp).join('|'), 'gi');
    let output = '';
    let last = 0;
    let match;
    while ((match = expression.exec(value)) !== null) {
      if (!match[0]) {
        expression.lastIndex += 1;
        continue;
      }
      output += escapeHtml(value.slice(last, match.index));
      output += '<mark>' + escapeHtml(match[0]) + '</mark>';
      last = match.index + match[0].length;
    }
    return output + escapeHtml(value.slice(last));
  }

  function clearSearchResults(message, detail) {
    if (!dom.searchResults) return;
    updateSearchHints(false);
    dom.searchResults.hidden = false;
    dom.searchResults.innerHTML = `
      <div class="search-empty">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>
        <b>${escapeHtml(message)}</b>
        <p>${escapeHtml(detail)}</p>
      </div>
    `;
  }

  function runSearch() {
    if (!dom.searchInput) return;
    if (searchTimer) {
      clearTimeout(searchTimer);
      searchTimer = 0;
    }
    const raw = dom.searchInput.value.trim();
    const query = raw.toLowerCase();
    const terms = query.split(/\s+/).filter(Boolean);

    if (!terms.length) {
      updateSearchHints(true);
      if (dom.searchResults) {
        dom.searchResults.hidden = true;
        dom.searchResults.innerHTML = '';
      }
      if (dom.searchCount) dom.searchCount.textContent = '';
      return;
    }

    if (!searchData) {
      if (dom.searchCount) dom.searchCount.textContent = '';
      clearSearchResults('搜索索引还没有准备好', '请刷新页面后重试；也可以直接进入对应科目，使用科目内的搜索。');
      return;
    }

    const results = [];
    for (const item of searchData) {
      if (currentFilter !== 'all' && item.subject !== currentFilter) continue;
      let matchesAll = true;
      for (const term of terms) {
        if (!item.haystack.includes(term)) {
          matchesAll = false;
          break;
        }
      }
      if (!matchesAll) continue;

      let score = 0;
      for (const term of terms) {
        if (item.titleLower === term) score += 160;
        else if (item.titleLower.startsWith(term)) score += 72;
        else if (item.titleLower.includes(term)) score += 44;
        if (item.categoryLower.includes(term)) score += 14;
        score += 4;
      }
      if (item.titleLower === query) score += 90;
      if (terms.length > 1 && terms.every(term => item.titleLower.includes(term))) score += 35;
      results.push({ item, score });
    }
    results.sort((a, b) => b.score - a.score);

    const total = results.length;
    const shown = results.slice(0, MAX_RESULTS);
    updateSearchHints(false);
    dom.searchResults.hidden = false;
    if (dom.searchCount) {
      dom.searchCount.textContent = total === 0
        ? '0 条结果'
        : total > MAX_RESULTS
          ? '共 ' + formatNumber(total) + ' 条 · 显示前 ' + MAX_RESULTS + ' 条'
          : '共 ' + formatNumber(total) + ' 条';
    }

    if (!total) {
      clearSearchResults('没有找到相关内容', '换个更短的关键词试试，例如「极限」「指针」「分部积分」「刚体」。');
      return;
    }

    dom.searchResults.innerHTML = shown.map(({ item }) => {
      const snippet = searchSnippet(item.text, terms, 176);
      return `
        <button class="result-item" type="button" data-subject="${item.subject}" data-target="${escapeHtml(item.target || item.id)}" data-id="${escapeHtml(item.id)}">
          <span class="result-meta">
            <span class="subject-badge subject-badge--${item.subject}">${escapeHtml(SUBJECTS[item.subject].tabName)}</span>
            <span>${escapeHtml(clip(item.category, 74))}</span>
          </span>
          <span class="result-title">${highlight(item.title, terms)}</span>
          <span class="result-snippet">${highlight(snippet, terms)}</span>
        </button>
      `;
    }).join('');
  }

  function focusResult(offset) {
    if (!dom.searchResults) return;
    const items = $$('.result-item', dom.searchResults);
    if (!items.length) return;
    const current = document.activeElement;
    let index = items.indexOf(current);
    if (index === -1) index = offset > 0 ? -1 : 0;
    const next = Math.max(0, Math.min(items.length - 1, index + offset));
    if (items[next]) items[next].focus();
  }

  // ------------------------------------------------------------------
  // Learning archive: export / import
  // ------------------------------------------------------------------
  function archiveDetail(subject) {
    const meta = SUBJECTS[subject];
    const stat = stats[subject];
    let detail = meta.masteryLabel + ' ' + formatNumber(stat.mastered) + ' / ' + formatNumber(meta.total);
    if (meta.showFavorites) detail += ' · 收藏 ' + formatNumber(stat.favorites);
    if (subject === 'physics') detail += ' · 专项 ' + formatNumber(stat.quizAnswered) + ' / ' + PHYSICS_QUIZ_TOTAL;
    return detail;
  }

  function renderArchiveSummary() {
    if (!dom.archiveSummary) return;
    dom.archiveSummary.innerHTML = SUBJECT_KEYS.map(subject => {
      const meta = SUBJECTS[subject];
      const stat = stats[subject];
      const detail = archiveDetail(subject);
      return `
        <div class="archive-row">
          <div class="archive-row-head">
            <b>${escapeHtml(meta.name)}</b>
            <span>${escapeHtml(detail)}</span>
          </div>
          <span class="bar" role="progressbar" aria-label="${escapeHtml(meta.name)}${escapeHtml(meta.masteryLabel)}进度" aria-valuemin="0" aria-valuemax="${meta.total}" aria-valuenow="${stat.mastered}"><span style="width:${stat.percent}%"></span></span>
          <p class="last-line">${escapeHtml(lastLineFor(subject))}</p>
        </div>
      `;
    }).join('');
  }

  function setArchiveStatus(message, tone = '') {
    if (!dom.archiveStatus) return;
    dom.archiveStatus.textContent = message;
    dom.archiveStatus.classList.toggle('is-error', tone === 'error');
    dom.archiveStatus.classList.toggle('is-info', tone === 'info');
  }

  function openArchive() {
    if (!dom.archiveDialog) return;
    setArchiveStatus('');
    refreshStats();
    renderArchiveSummary();
    dom.archiveDialog.showModal();
    document.body.classList.add('modal-open');
  }

  function closeDialog(dialog) {
    if (dialog && dialog.open) dialog.close();
  }

  function localDateStamp() {
    const now = new Date();
    const pad = value => String(value).padStart(2, '0');
    return now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
  }

  function exportRecords() {
    const subjects = {};
    let available = 0;
    for (const subject of SUBJECT_KEYS) {
      if (subject === 'physics') {
        const state = readStoredState(SUBJECTS.physics.storageKey);
        const checkboxes = readPhysicsCheckboxes();
        if ((state && Object.keys(state).length) || checkboxes.length) {
          subjects.physics = { state: state || {}, checkboxes };
          available += 1;
        } else {
          subjects.physics = null;
        }
        continue;
      }
      const state = readStoredState(SUBJECTS[subject].storageKey);
      if (state && Object.keys(state).length) {
        subjects[subject] = state;
        available += 1;
      } else {
        subjects[subject] = null;
      }
    }
    if (!available) {
      setArchiveStatus('还没有可导出的学习记录。先在任一科目里开始复习吧。', 'info');
      return;
    }
    const payload = {
      app: 'shijie-review',
      version: ARCHIVE_VERSION,
      exportedAt: new Date().toISOString(),
      subjects,
    };
    try {
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = '拾阶_学习档案_' + localDateStamp() + '.json';
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      setArchiveStatus('已导出 ' + available + ' 科的学习记录。换设备后用「导入记录」即可继续。');
    } catch {
      setArchiveStatus('导出失败。请检查浏览器是否允许下载文件，然后重试。', 'error');
    }
  }

  function normaliseImportedFile(object) {
    const writes = {};
    if (object && object.app === 'shijie-review' && (object.version === 1 || object.version === 2) && object.subjects && typeof object.subjects === 'object' && !Array.isArray(object.subjects)) {
      for (const subject of SUBJECT_KEYS) {
        if (subject === 'physics') {
          const value = object.subjects.physics;
          if (object.version === 2 && value && typeof value === 'object' && !Array.isArray(value)) {
            const state = value.state && typeof value.state === 'object' && !Array.isArray(value.state) ? value.state : {};
            const checkboxes = Array.isArray(value.checkboxes)
              ? Array.from(new Set(value.checkboxes.filter(n => Number.isInteger(n) && n >= 0 && n < SUBJECTS.physics.total)))
              : [];
            if (Object.keys(state).length || checkboxes.length) writes.physics = { state, checkboxes };
          }
          continue;
        }
        const state = object.subjects[subject];
        if (state && typeof state === 'object' && !Array.isArray(state) && Object.keys(state).length) {
          writes[subject] = state;
        }
      }
      return { writes, format: 'archive' };
    }
    if (object && object.ver === 1 && object.state && typeof object.state === 'object' && !Array.isArray(object.state)) {
      const state = object.state;
      const looksLikeGaocheng = Array.isArray(state.done) || Array.isArray(state.pins) || state.quiz || state.timers;
      const keys = Object.keys(state);
      const looksLikeGaoshu = state.fs !== undefined || keys.some(key => /^[fd]\d+-\d+/.test(key) || /^(score|time)\d+$/.test(key));
      if (looksLikeGaocheng) return { writes: { gaocheng: state }, format: 'native' };
      if (looksLikeGaoshu) return { writes: { gaoshu: state }, format: 'native' };
      return { writes, format: 'native' };
    }
    return { writes, format: '' };
  }

  function reloadLoadedFrames() {
    for (const subject of SUBJECT_KEYS) {
      if (!started[subject] || !ready[subject]) continue;
      try {
        const current = getInner(subject);
        pendingTarget[subject] = current;
        lastInner[subject] = current;
        ready[subject] = false;
        frameEls[subject].contentWindow.location.reload();
      } catch {
        // A fresh load will pick up the imported data anyway.
      }
    }
    const activeReady = active !== 'home' && ready[active];
    dom.stage.classList.toggle('is-loading', active !== 'home' && !activeReady);
  }

  async function importFile(file) {
    if (!file) return;
    setArchiveStatus('');
    let object;
    try {
      const text = await file.text();
      object = JSON.parse(text);
    } catch {
      setArchiveStatus('导入失败：这个文件不是有效的 JSON。请选择本站导出的学习档案。', 'error');
      return;
    }

    const normalised = normaliseImportedFile(object);
    const subjects = SUBJECT_KEYS.filter(subject => normalised.writes[subject]);
    if (!subjects.length) {
      setArchiveStatus('导入失败：没有识别到可用的学习记录。请使用本站「导出全部记录」生成的 JSON 文件。', 'error');
      return;
    }

    const names = subjects.map(subject => SUBJECTS[subject].name).join('、');
    const confirmed = window.confirm('导入后将覆盖当前浏览器中「' + names + '」的学习进度，继续吗？');
    if (!confirmed) return;

    try {
      for (const subject of subjects) {
        const write = normalised.writes[subject];
        if (subject === 'physics') {
          localStorage.setItem(SUBJECTS.physics.storageKey, JSON.stringify(write.state || {}));
          const checked = new Set(write.checkboxes || []);
          for (let i = 0; i < SUBJECTS.physics.total; i += 1) {
            localStorage.setItem(SUBJECTS.physics.checkboxPrefix + i, checked.has(i) ? '1' : '0');
          }
        } else {
          localStorage.setItem(SUBJECTS[subject].storageKey, JSON.stringify(write));
        }
      }
    } catch {
      setArchiveStatus('导入失败：浏览器未允许写入本地存储。请检查隐私设置后重试。', 'error');
      return;
    }

    reloadLoadedFrames();
    refreshAll();
    setArchiveStatus('已导入「' + names + '」的学习记录。正在重新载入对应科目…');
  }

  // ------------------------------------------------------------------
  // Events / startup
  // ------------------------------------------------------------------
  function bindGlobalEvents() {
    document.addEventListener('click', event => {
      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;

      const closeButton = target.closest('[data-close-dialog]');
      if (closeButton) {
        closeDialog(closeButton.closest('dialog'));
        return;
      }

      const searchButton = target.closest('[data-open-search]');
      if (searchButton) {
        openSearch();
        return;
      }

      const recordsButton = target.closest('[data-open-records]');
      if (recordsButton) {
        if (dom.searchDialog.open) closeSearch();
        openArchive();
        return;
      }

      const filterButton = target.closest('[data-filter]');
      if (filterButton) {
        currentFilter = filterButton.dataset.filter || 'all';
        for (const button of $$('[data-filter]', dom.searchDialog)) {
          const isActive = button === filterButton;
          button.classList.toggle('is-active', isActive);
          button.setAttribute('aria-pressed', String(isActive));
        }
        runSearch();
        return;
      }

      const chip = target.closest('[data-query]');
      if (chip && dom.searchDialog.contains(chip)) {
        dom.searchInput.value = chip.dataset.query || '';
        dom.searchInput.focus();
        runSearch();
        return;
      }

      const resumeButton = target.closest('[data-resume]');
      if (resumeButton) {
        const subject = resumeButton.dataset.resume;
        if (SUBJECTS[subject]) {
          openSubject(subject, targetForSubject(subject), { push: true, focus: true });
        }
        return;
      }

      const resultButton = target.closest('.result-item');
      if (resultButton && dom.searchDialog.contains(resultButton)) {
        const subject = resultButton.dataset.subject;
        const target = resultButton.dataset.target || resultButton.dataset.id || '';
        closeSearch();
        if (SUBJECTS[subject]) openSubject(subject, target, { push: true, focus: true });
        return;
      }

      const navButton = target.closest('[data-nav]');
      if (navButton) {
        if (navButton.disabled) return;
        handleNavClick(navButton.dataset.nav, navButton.dataset.target || '');
      }
    });

    if (dom.heroContinue) {
      dom.heroContinue.addEventListener('click', () => {
        if (dom.heroContinue.dataset.resumeSubject && SUBJECTS[dom.heroContinue.dataset.resumeSubject]) {
          openSubject(
            dom.heroContinue.dataset.resumeSubject,
            dom.heroContinue.dataset.resumeTarget || '',
            { push: true, focus: true }
          );
          return;
        }
        const target = document.getElementById('subjects');
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    if (dom.searchInput) {
      dom.searchInput.addEventListener('input', () => {
        if (searchTimer) clearTimeout(searchTimer);
        searchTimer = setTimeout(runSearch, 70);
      });
      dom.searchInput.addEventListener('search', () => {
        if (!dom.searchInput.value.trim()) runSearch();
      });
      dom.searchInput.addEventListener('keydown', event => {
        if (event.key === 'Enter') {
          event.preventDefault();
          runSearch();
          const first = $('.result-item', dom.searchResults);
          if (first) first.click();
        } else if (event.key === 'ArrowDown') {
          event.preventDefault();
          focusResult(1);
        }
      });
    }

    if (dom.searchResults) {
      dom.searchResults.addEventListener('keydown', event => {
        if (event.key === 'ArrowDown') {
          event.preventDefault();
          focusResult(1);
        } else if (event.key === 'ArrowUp') {
          event.preventDefault();
          if (document.activeElement === $('.result-item', dom.searchResults)) {
            dom.searchInput.focus();
          } else {
            focusResult(-1);
          }
        }
      });
    }

    if (dom.searchDialog) {
      dom.searchDialog.addEventListener('close', setModalOpenClass);
      dom.searchDialog.addEventListener('cancel', event => {
        event.preventDefault();
        closeSearch();
      });
      dom.searchDialog.addEventListener('click', event => {
        if (event.target === dom.searchDialog) closeSearch();
      });
      dom.searchDialog.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
          event.preventDefault();
          closeSearch();
        }
      });
    }

    if (dom.archiveDialog) {
      dom.archiveDialog.addEventListener('close', setModalOpenClass);
      dom.archiveDialog.addEventListener('click', event => {
        if (event.target === dom.archiveDialog) closeDialog(dom.archiveDialog);
      });
    }

    if (dom.exportRecords) dom.exportRecords.addEventListener('click', exportRecords);
    if (dom.importRecords) dom.importRecords.addEventListener('click', () => dom.importFile.click());
    if (dom.importFile) {
      dom.importFile.addEventListener('change', async () => {
        const file = dom.importFile.files && dom.importFile.files[0];
        dom.importFile.value = '';
        if (file) await importFile(file);
      });
    }

    window.addEventListener('keydown', event => {
      const modifier = event.ctrlKey || event.metaKey;
      const key = event.key.toLowerCase();
      if (modifier && key === 'k') {
        event.preventDefault();
        if (!dom.archiveDialog.open) openSearch();
        return;
      }
      if (event.key === '/' && !modifier && !event.altKey) {
        const element = event.target;
        const tag = element && element.tagName ? element.tagName : '';
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (element && element.isContentEditable)) return;
        if (dom.archiveDialog.open) return;
        event.preventDefault();
        openSearch();
      }
    });

    window.addEventListener('message', event => {
      if (!event.data || event.data.type !== 'shijie:open-search') return;
      const fromSubjectFrame = Object.values(frameEls).some(frame => frame.contentWindow === event.source);
      if (!fromSubjectFrame) return;
      if (dom.archiveDialog && dom.archiveDialog.open) return;
      openSearch();
    });

    window.addEventListener('hashchange', applyLocation);
    window.addEventListener('storage', event => {
      if (event.key === null || event.key === 'gc1111v1' || event.key === 'calculus.studio.1' || event.key === 'tj95-v3' || (typeof event.key === 'string' && event.key.startsWith('tjphys-v2-'))) {
        refreshStats();
        renderHeroProgress();
        renderCardStats();
        updateHeroContinue();
        if (dom.archiveDialog.open) renderArchiveSummary();
      }
    });
  }

  function updateToday() {
    if (!dom.today) return;
    const now = new Date();
    const weekdays = ['日', '一', '二', '三', '四', '五', '六'];
    dom.today.textContent = (now.getMonth() + 1) + ' 月 ' + now.getDate() + ' 日 · 周' + weekdays[now.getDay()];
  }

  function init() {
    setupFrames();
    prepareIndex();
    updateToday();
    bindGlobalEvents();

    if (!location.hash) {
      try { history.replaceState(null, '', '#/'); } catch {}
    }
    refreshAll();
    applyLocation();
  }

  init();
})();
