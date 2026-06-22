/* ═══════════════════════════════════════════════════════════
   Coli — script.js
   StorageManager · App State · Rendering · Events
═══════════════════════════════════════════════════════════ */

'use strict';

/* ─────────────────────────────────────────
   STORAGE MANAGER
───────────────────────────────────────── */

const StorageManager = {
  save(key, value) {
    try { localStorage.setItem(`gb_${key}`, JSON.stringify(value)); return true; }
    catch (e) { console.error('Storage Save Error:', e); return false; }
  },
  get(key, defaultValue = null) {
    try {
      const item = localStorage.getItem(`gb_${key}`);
      return item !== null ? JSON.parse(item) : defaultValue;
    } catch (e) { console.error('Storage Get Error:', e); return defaultValue; }
  },
  remove(key) { localStorage.removeItem(`gb_${key}`); },
  applyTheme(defaultTheme = 'neutral-mint-light') {
    const theme = this.get('theme', defaultTheme);
    document.documentElement.setAttribute('data-theme', theme);
    updateThemeIcon(theme);
  }
};

/* ─────────────────────────────────────────
   HELPERS
───────────────────────────────────────── */

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

function genInviteCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

function initials(name) {
  return name.trim().split(/\s+/).map(w => w[0]).join('').toUpperCase().slice(0, 2);
}

function formatDate(isoDate) {
  if (!isoDate) return '—';
  const d = new Date(isoDate + 'T00:00:00');
  return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' });
}

function isOverdue(isoDate) {
  if (!isoDate) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const d = new Date(isoDate + 'T00:00:00');
  return d < today;
}

function nextDate(isoDate, recurrence) {
  const d = new Date(isoDate + 'T00:00:00');
  switch (recurrence) {
    case 'daily':   d.setDate(d.getDate() + 1); break;
    case 'weekly':  d.setDate(d.getDate() + 7); break;
    case 'monthly': d.setMonth(d.getMonth() + 1); break;
    default: return null;
  }
  return d.toISOString().slice(0, 10);
}

function recurrenceLabel(r) {
  return { once: null, daily: 'ежедневно', weekly: 'еженедельно', monthly: 'ежемесячно' }[r] || null;
}

function timeAgo(ts) {
  const diff = Date.now() - ts;
  const m = Math.floor(diff / 60000);
  if (m < 1)  return 'только что';
  if (m < 60) return `${m} мин. назад`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} ч. назад`;
  const dd = Math.floor(h / 24);
  return `${dd} д. назад`;
}

/* ─────────────────────────────────────────
   STATE
───────────────────────────────────────── */

let state = {
  /** Current user id */
  userId: null,
  /** Current space code */
  spaceCode: null,
};

function loadSpace() {
  return StorageManager.get(`space_${state.spaceCode}`, null);
}

function saveSpace(space) {
  StorageManager.save(`space_${state.spaceCode}`, space);
}

function loadSession() {
  const session = StorageManager.get('session', null);
  if (!session) return false;
  state.userId = session.userId;
  state.spaceCode = session.spaceCode;
  return true;
}

function saveSession() {
  StorageManager.save('session', { userId: state.userId, spaceCode: state.spaceCode });
}

/* ─────────────────────────────────────────
   THEME
───────────────────────────────────────── */

function updateThemeIcon(theme) {
  const isDark = theme.includes('dark');
  document.getElementById('iconLight').style.display = isDark ? 'none' : '';
  document.getElementById('iconDark').style.display  = isDark ? '' : 'none';
}

/* ─────────────────────────────────────────
   SCREENS
───────────────────────────────────────── */

function showApp() {
  document.getElementById('screen-onboarding').hidden = true;
  document.getElementById('screen-app').hidden = false;

  const space = loadSpace();
  if (!space) { logout(); return; }

  document.getElementById('headerSpaceName').textContent = space.name;
  document.getElementById('dashGreeting').textContent = `Привет, ${currentUser().name} 👋`;

  renderDashboard();
  renderFeed();
  initCalendar();
}

function showOnboarding() {
  document.getElementById('screen-onboarding').hidden = false;
  document.getElementById('screen-app').hidden = true;
}

function currentUser() {
  const space = loadSpace();
  return space?.members.find(m => m.id === state.userId) || { name: '?', id: '' };
}

/* ─────────────────────────────────────────
   ONBOARDING FORMS
───────────────────────────────────────── */

function initOnboarding() {
  // Tab switching
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => { b.classList.remove('active'); b.setAttribute('aria-selected', 'false'); });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      document.getElementById('tab-create').hidden = btn.dataset.tab !== 'create';
      document.getElementById('tab-join').hidden   = btn.dataset.tab !== 'join';
    });
  });

  // Create space
  document.getElementById('formCreate').addEventListener('submit', async e => {
    e.preventDefault();
    const nameVal  = document.getElementById('createName').value.trim();
    const spaceVal = document.getElementById('createSpace').value.trim();
    const errEl    = document.getElementById('createError');
    const btn      = e.target.querySelector('button[type="submit"]');

    if (!nameVal || !spaceVal) {
      showFieldError(errEl, 'Заполните все поля');
      return;
    }

    btn.disabled = true; btn.textContent = 'Создание...';
    await delay(600);

    const userId = uid();
    const code   = genInviteCode();
    const space  = {
      name: spaceVal,
      code,
      members: [{ id: userId, name: nameVal }],
      tasks: [],
      feed: []
    };

    state.userId = userId;
    state.spaceCode = code;
    StorageManager.save(`space_${code}`, space);
    saveSession();

    btn.disabled = false; btn.textContent = 'Создать';
    errEl.hidden = true;
    showApp();
  });

  // Join space
  document.getElementById('formJoin').addEventListener('submit', async e => {
    e.preventDefault();
    const nameVal = document.getElementById('joinName').value.trim();
    const codeVal = document.getElementById('joinCode').value.trim().toUpperCase();
    const errEl   = document.getElementById('joinError');
    const btn     = e.target.querySelector('button[type="submit"]');

    if (!nameVal || !codeVal) {
      showFieldError(errEl, 'Заполните все поля');
      return;
    }

    btn.disabled = true; btn.textContent = 'Вхожу...';
    await delay(600);

    const space = StorageManager.get(`space_${codeVal}`, null);
    if (!space) {
      showFieldError(errEl, 'Пространство с таким кодом не найдено');
      btn.disabled = false; btn.textContent = 'Войти';
      return;
    }

    // check if name already taken — allow rejoining by same name
    let member = space.members.find(m => m.name.toLowerCase() === nameVal.toLowerCase());
    let userId;
    if (member) {
      userId = member.id;
    } else {
      userId = uid();
      space.members.push({ id: userId, name: nameVal });
      StorageManager.save(`space_${codeVal}`, space);
    }

    state.userId = userId;
    state.spaceCode = codeVal;
    saveSession();

    btn.disabled = false; btn.textContent = 'Войти';
    errEl.hidden = true;
    showApp();
  });
}

function showFieldError(el, msg) {
  el.textContent = msg;
  el.hidden = false;
}

function delay(ms) { return new Promise(r => setTimeout(r, ms)); }

/* ─────────────────────────────────────────
   DASHBOARD
───────────────────────────────────────── */

function renderDashboard() {
  const space = loadSpace();
  const now = new Date(); now.setHours(0,0,0,0);

  const active  = space.tasks.filter(t => !t.done && !isOverdue(t.date));
  const overdue = space.tasks.filter(t => !t.done && isOverdue(t.date));

  document.getElementById('badgeActive').textContent  = active.length;
  document.getElementById('badgeOverdue').textContent = overdue.length;

  renderTaskList('listActive',  active,  'emptyActive');
  renderTaskList('listOverdue', overdue, 'emptyOverdue');
}

function renderTaskList(containerId, tasks, emptyId) {
  const container = document.getElementById(containerId);
  const emptyEl   = document.getElementById(emptyId);

  container.innerHTML = '';

  if (tasks.length === 0) {
    emptyEl.hidden = false;
    return;
  }
  emptyEl.hidden = true;

  tasks.forEach(task => {
    container.appendChild(buildTaskCard(task));
  });
}

function buildTaskCard(task) {
  const space     = loadSpace();
  const over      = isOverdue(task.date);
  const member    = space.members.find(m => m.id === task.assigneeId);
  const recLabel  = recurrenceLabel(task.recurrence);

  const card = document.createElement('article');
  card.className = `task-card${over ? ' is-overdue' : ''}`;
  card.dataset.id = task.id;

  card.innerHTML = `
    <div class="task-card-top">
      <p class="task-name">${escHtml(task.title)}</p>
    </div>
    ${task.description ? `<p class="task-desc">${escHtml(task.description)}</p>` : ''}
    <div class="task-meta">
      <span class="task-chip${over ? ' is-overdue' : ''}">
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
        ${formatDate(task.date)}
      </span>
      ${member ? `<span class="task-chip">${escHtml(member.name)}</span>` : ''}
      ${recLabel ? `<span class="task-chip is-recurrent">${recLabel}</span>` : ''}
    </div>
    <div class="task-actions">
      <button class="btn btn-done btn-sm" data-action="done" data-id="${task.id}">✓ Выполнено</button>
      <button class="btn btn-delete btn-sm" data-action="delete" data-id="${task.id}">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>
      </button>
    </div>
  `;

  card.querySelector('[data-action="done"]').addEventListener('click', () => completeTask(task.id));
  card.querySelector('[data-action="delete"]').addEventListener('click', () => deleteTask(task.id));

  return card;
}

function completeTask(taskId) {
  const space = loadSpace();
  const task  = space.tasks.find(t => t.id === taskId);
  if (!task) return;

  task.done = true;
  task.doneAt = Date.now();
  task.doneBy = state.userId;

  // Feed entry
  const user = currentUser();
  space.feed.unshift({
    id: uid(),
    type: 'done',
    taskTitle: task.title,
    userId: state.userId,
    userName: user.name,
    ts: Date.now()
  });

  // Auto-create next recurrence
  if (task.recurrence !== 'once') {
    const next = nextDate(task.date, task.recurrence);
    if (next) {
      space.tasks.push({
        id: uid(),
        title: task.title,
        description: task.description,
        assigneeId: task.assigneeId,
        date: next,
        recurrence: task.recurrence,
        done: false,
        createdAt: Date.now()
      });
    }
  }

  saveSpace(space);
  renderDashboard();
  renderFeed();
  rebuildCalendar();
}

function deleteTask(taskId) {
  const space = loadSpace();
  space.tasks = space.tasks.filter(t => t.id !== taskId);
  saveSpace(space);
  renderDashboard();
  rebuildCalendar();
}

/* ─────────────────────────────────────────
   ADD TASK MODAL
───────────────────────────────────────── */

function initTaskModal() {
  const modal  = document.getElementById('modalTask');
  const form   = document.getElementById('formTask');
  const errEl  = document.getElementById('taskError');

  document.getElementById('btnAddTask').addEventListener('click', () => {
    form.reset();
    errEl.hidden = true;
    populateAssigneeSelect();
    // default to today
    document.getElementById('taskDate').value = new Date().toISOString().slice(0,10);
    modal.showModal();
  });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const title     = document.getElementById('taskTitle').value.trim();
    const desc      = document.getElementById('taskDesc').value.trim();
    const assignee  = document.getElementById('taskAssignee').value;
    const date      = document.getElementById('taskDate').value;
    const recur     = document.getElementById('taskRecurrence').value;
    const btn       = form.querySelector('button[type="submit"]');

    if (!title || !date) {
      showFieldError(errEl, 'Укажите название и дату');
      return;
    }

    btn.disabled = true; btn.textContent = 'Создание...';
    await delay(500);

    const space = loadSpace();
    const task = {
      id: uid(),
      title,
      description: desc,
      assigneeId: assignee || null,
      date,
      recurrence: recur,
      done: false,
      createdAt: Date.now()
    };
    space.tasks.push(task);

    // Feed
    const user = currentUser();
    space.feed.unshift({
      id: uid(),
      type: 'create',
      taskTitle: title,
      userId: state.userId,
      userName: user.name,
      ts: Date.now()
    });

    saveSpace(space);
    errEl.hidden = true;
    modal.close();
    btn.disabled = false; btn.textContent = 'Создать задачу';
    renderDashboard();
    renderFeed();
    rebuildCalendar();
  });
}

function populateAssigneeSelect() {
  const space  = loadSpace();
  const select = document.getElementById('taskAssignee');
  select.innerHTML = '<option value="">— Не назначен —</option>';
  space.members.forEach(m => {
    const opt = document.createElement('option');
    opt.value = m.id;
    opt.textContent = m.name;
    select.appendChild(opt);
  });
}

/* ─────────────────────────────────────────
   FEED
───────────────────────────────────────── */

function renderFeed() {
  const space   = loadSpace();
  const listEl  = document.getElementById('feedList');
  const emptyEl = document.getElementById('emptyFeed');

  listEl.innerHTML = '';

  if (!space.feed || space.feed.length === 0) {
    emptyEl.hidden = false;
    return;
  }
  emptyEl.hidden = true;

  space.feed.forEach(ev => {
    const item = document.createElement('div');
    item.className = 'feed-item';

    const actionText = ev.type === 'done'
      ? `выполнил(а) задачу <strong>${escHtml(ev.taskTitle)}</strong>`
      : `создал(а) задачу <strong>${escHtml(ev.taskTitle)}</strong>`;

    item.innerHTML = `
      <div class="feed-avatar">${initials(ev.userName)}</div>
      <div class="feed-body">
        <p class="feed-text"><strong>${escHtml(ev.userName)}</strong> ${actionText}</p>
        <p class="feed-time">${timeAgo(ev.ts)}</p>
      </div>
    `;
    listEl.appendChild(item);
  });
}

/* ─────────────────────────────────────────
   CALENDAR
───────────────────────────────────────── */

let calYear, calMonth;

function initCalendar() {
  const now = new Date();
  calYear  = now.getFullYear();
  calMonth = now.getMonth();
  rebuildCalendar();

  document.getElementById('calPrev').addEventListener('click', () => {
    calMonth--;
    if (calMonth < 0) { calMonth = 11; calYear--; }
    rebuildCalendar();
  });

  document.getElementById('calNext').addEventListener('click', () => {
    calMonth++;
    if (calMonth > 11) { calMonth = 0; calYear++; }
    rebuildCalendar();
  });

  document.getElementById('calDayClose').addEventListener('click', () => {
    document.getElementById('calDayPanel').hidden = true;
    document.querySelectorAll('.cal-cell.is-selected').forEach(c => c.classList.remove('is-selected'));
  });
}

function rebuildCalendar() {
  const months = ['Январь','Февраль','Март','Апрель','Май','Июнь',
                  'Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
  document.getElementById('calMonthLabel').textContent = `${months[calMonth]} ${calYear}`;

  const space  = loadSpace();
  const grid   = document.getElementById('calGrid');
  grid.innerHTML = '';

  const firstDay = new Date(calYear, calMonth, 1);
  const lastDay  = new Date(calYear, calMonth + 1, 0);
  // Monday-based week
  let startDow = firstDay.getDay(); // 0=Sun
  startDow = startDow === 0 ? 6 : startDow - 1;

  const today = new Date(); today.setHours(0,0,0,0);

  // Cells for previous month padding
  for (let i = 0; i < startDow; i++) {
    const d = new Date(calYear, calMonth, 1 - (startDow - i));
    grid.appendChild(buildCalCell(d, space, today, true));
  }

  // Current month
  for (let d = 1; d <= lastDay.getDate(); d++) {
    const date = new Date(calYear, calMonth, d);
    grid.appendChild(buildCalCell(date, space, today, false));
  }

  // Padding after
  const total = startDow + lastDay.getDate();
  const remaining = total % 7 === 0 ? 0 : 7 - (total % 7);
  for (let i = 1; i <= remaining; i++) {
    const date = new Date(calYear, calMonth + 1, i);
    grid.appendChild(buildCalCell(date, space, today, true));
  }
}

function buildCalCell(date, space, today, otherMonth) {
  const iso = date.toISOString().slice(0, 10);
  const dayTasks = space.tasks.filter(t => !t.done && t.date === iso);

  const cell = document.createElement('div');
  cell.className = 'cal-cell';
  if (otherMonth) cell.classList.add('is-other-month');
  if (date.getTime() === today.getTime()) cell.classList.add('is-today');

  const numEl = document.createElement('div');
  numEl.className = 'cal-day-num';
  numEl.textContent = date.getDate();
  cell.appendChild(numEl);

  if (dayTasks.length > 0) {
    const dots = document.createElement('div');
    dots.className = 'cal-dots';
    dayTasks.slice(0, 5).forEach(t => {
      const dot = document.createElement('span');
      dot.className = `cal-dot${isOverdue(t.date) ? ' is-overdue' : ''}`;
      dots.appendChild(dot);
    });
    cell.appendChild(dots);
  }

  cell.addEventListener('click', () => openCalDay(iso, date));
  return cell;
}

function openCalDay(iso, date) {
  document.querySelectorAll('.cal-cell.is-selected').forEach(c => c.classList.remove('is-selected'));
  // Mark selected
  document.querySelectorAll('.cal-cell').forEach(c => {
    const numEl = c.querySelector('.cal-day-num');
    if (numEl && !c.classList.contains('is-other-month')) {
      const d = new Date(calYear, calMonth, parseInt(numEl.textContent));
      if (d.toISOString().slice(0,10) === iso) c.classList.add('is-selected');
    }
  });

  const panel    = document.getElementById('calDayPanel');
  const titleEl  = document.getElementById('calDayTitle');
  const listEl   = document.getElementById('calDayTasks');

  titleEl.textContent = date.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });
  listEl.innerHTML = '';

  const space    = loadSpace();
  const dayTasks = space.tasks.filter(t => !t.done && t.date === iso);

  if (dayTasks.length === 0) {
    listEl.innerHTML = '<p class="empty-hint">Задач на этот день нет</p>';
  } else {
    dayTasks.forEach(t => listEl.appendChild(buildTaskCard(t)));
  }

  panel.hidden = false;
}

/* ─────────────────────────────────────────
   SPACE PANEL MODAL
───────────────────────────────────────── */

function initSpaceModal() {
  document.getElementById('btnSpace').addEventListener('click', () => {
    const space = loadSpace();
    document.getElementById('spaceNameVal').textContent   = space.name;
    document.getElementById('spaceInviteCode').textContent = space.code;

    const list = document.getElementById('membersList');
    list.innerHTML = '';
    space.members.forEach(m => {
      const li = document.createElement('li');
      li.className = 'member-item';
      li.innerHTML = `
        <span class="member-avatar">${initials(m.name)}</span>
        ${escHtml(m.name)}
        ${m.id === state.userId ? '<span class="member-you">это вы</span>' : ''}
      `;
      list.appendChild(li);
    });

    document.getElementById('copyHint').hidden = true;
    document.getElementById('modalSpace').showModal();
  });

  document.getElementById('btnCopyCode').addEventListener('click', () => {
    const code = document.getElementById('spaceInviteCode').textContent;
    navigator.clipboard.writeText(code).then(() => {
      document.getElementById('copyHint').hidden = false;
      setTimeout(() => { document.getElementById('copyHint').hidden = true; }, 2000);
    });
  });
}

/* ─────────────────────────────────────────
   MODAL CLOSE
───────────────────────────────────────── */

function initModalClose() {
  document.querySelectorAll('[data-close]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.getElementById(btn.dataset.close)?.close();
    });
  });

  document.querySelectorAll('dialog.modal').forEach(dialog => {
    dialog.addEventListener('click', e => {
      if (e.target === dialog) dialog.close();
    });
  });
}

/* ─────────────────────────────────────────
   VIEWS NAV
───────────────────────────────────────── */

function initViewNav() {
  document.querySelectorAll('.main-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.main-tab').forEach(b => { b.classList.remove('active'); b.setAttribute('aria-selected','false'); });
      btn.classList.add('active');
      btn.setAttribute('aria-selected','true');

      const view = btn.dataset.view;
      document.querySelectorAll('.view').forEach(v => v.hidden = true);
      document.getElementById(`view-${view}`).hidden = false;

      if (view === 'feed') renderFeed();
      if (view === 'calendar') rebuildCalendar();
    });
  });
}

/* ─────────────────────────────────────────
   THEME TOGGLE
───────────────────────────────────────── */

function initTheme() {
  document.getElementById('btnTheme').addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current.includes('dark') ? 'neutral-mint-light' : 'neutral-mint-dark';
    document.documentElement.setAttribute('data-theme', next);
    StorageManager.save('theme', next);
    updateThemeIcon(next);
  });
}

/* ─────────────────────────────────────────
   LOGOUT
───────────────────────────────────────── */

function logout() {
  StorageManager.remove('session');
  state.userId    = null;
  state.spaceCode = null;
  showOnboarding();
}

function initLogout() {
  document.getElementById('btnLogout').addEventListener('click', logout);
}

/* ─────────────────────────────────────────
   UTILS
───────────────────────────────────────── */

function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/* ─────────────────────────────────────────
   INIT
───────────────────────────────────────── */

document.addEventListener('DOMContentLoaded', () => {
  StorageManager.applyTheme('neutral-mint-light');

  initOnboarding();
  initTheme();
  initLogout();
  initModalClose();
  initTaskModal();
  initSpaceModal();
  initViewNav();

  if (loadSession()) {
    const space = loadSpace();
    if (space) {
      showApp();
    } else {
      showOnboarding();
    }
  } else {
    showOnboarding();
  }
});
