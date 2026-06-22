/* ═══════════════════════════════════════════════════════════
   PrepWise — script.js
   Vanilla JS, no dependencies, Claude API via fetch
═══════════════════════════════════════════════════════════ */

/* ── StorageManager ─────────────────────────────────────── */
const StorageManager = {
  save(key, value) {
    try {
      localStorage.setItem(`gb_${key}`, JSON.stringify(value));
      return true;
    } catch (e) {
      console.error('Storage Save Error:', e);
      return false;
    }
  },
  get(key, defaultValue = null) {
    try {
      const item = localStorage.getItem(`gb_${key}`);
      return item ? JSON.parse(item) : defaultValue;
    } catch (e) {
      console.error('Storage Get Error:', e);
      return defaultValue;
    }
  },
  remove(key) {
    localStorage.removeItem(`gb_${key}`);
  },
  applyTheme(defaultTheme = 'neutral-mint-light') {
    const theme = this.get('theme', defaultTheme);
    document.documentElement.setAttribute('data-theme', theme);
    updateThemeIcons(theme);
  }
};

/* ── Theme ──────────────────────────────────────────────── */
function updateThemeIcons(theme) {
  const isDark = theme === 'neutral-mint-dark';
  document.getElementById('iconSun').style.display  = isDark ? 'none' : '';
  document.getElementById('iconMoon').style.display = isDark ? '' : 'none';
}

document.getElementById('themeToggle').addEventListener('click', () => {
  const cur = document.documentElement.getAttribute('data-theme');
  const next = cur === 'neutral-mint-dark' ? 'neutral-mint-light' : 'neutral-mint-dark';
  document.documentElement.setAttribute('data-theme', next);
  StorageManager.save('theme', next);
  updateThemeIcons(next);
});

/* ── Helpers ────────────────────────────────────────────── */
const ROLES = {
  frontend: 'Фронтенд',
  backend:  'Бэкенд',
  fullstack:'Фулстек',
  data:     'Дата-аналитик'
};
const LEVELS = {
  junior: 'Джуниор',
  middle: 'Мидл',
  senior: 'Сеньор'
};

function scoreColor(s) {
  if (s >= 8) return 'var(--score-high)';
  if (s >= 5) return 'var(--score-mid)';
  return 'var(--score-low)';
}

function scoreBadgeClass(s) {
  if (s >= 8) return 'badge-success';
  if (s >= 5) return 'badge-warning';
  return 'badge-danger';
}

function diffLabel(d) {
  const map = { easy:'Лёгкий', medium:'Средний', hard:'Сложный' };
  return map[d] || d;
}

function formatDate(ts) {
  return new Date(ts).toLocaleDateString('ru-RU', {
    day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit'
  });
}

/* ── Claude API ─────────────────────────────────────────── */
async function callClaude(systemPrompt, userMessage) {
  const apiKey = StorageManager.get('api_key', '');
  if (!apiKey) throw new Error('NO_KEY');

  const resp = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true'
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      system: systemPrompt,
      messages: [{ role: 'user', content: userMessage }]
    })
  });

  if (!resp.ok) {
    const err = await resp.json().catch(() => ({}));
    throw new Error(err.error?.message || `HTTP ${resp.status}`);
  }
  const data = await resp.json();
  return data.content.map(b => b.type === 'text' ? b.text : '').join('');
}

/* ── Generate question ──────────────────────────────────── */
async function generateQuestion(role, level, topic, index, total, previousTopics) {
  const prevStr = previousTopics.length
    ? `Уже заданные темы: ${previousTopics.join(', ')}. Выбери другую тему.`
    : '';

  const system = `Ты — технический интервьюер. Отвечай ТОЛЬКО в формате JSON без markdown-обёрток.
Формат ответа:
{
  "question": "текст вопроса",
  "topic": "краткое название темы (1-3 слова)",
  "difficulty": "easy|medium|hard"
}`;

  const prompt = `Сгенерируй вопрос для собеседования.
Направление: ${ROLES[role] || role}
Уровень: ${LEVELS[level] || level}
Вопрос ${index + 1} из ${total}.
${prevStr}
Вопрос должен быть конкретным и проверять реальные знания.`;

  const raw = await callClaude(system, prompt);
  const clean = raw.replace(/```json|```/g, '').trim();
  return JSON.parse(clean);
}

/* ── Evaluate answer ────────────────────────────────────── */
async function evaluateAnswer(question, answer, role, level) {
  const system = `Ты — технический интервьюер. Отвечай ТОЛЬКО в формате JSON без markdown-обёрток.
Формат ответа:
{
  "score": <число от 1 до 10>,
  "feedback": "развёрнутая обратная связь на русском (3-5 предложений): что хорошо, что упущено, как улучшить",
  "isWeak": <true если score < 6>
}`;

  const prompt = `Вопрос: ${question}

Ответ кандидата: ${answer || '(ответ не предоставлен)'}

Направление: ${ROLES[role] || role}, Уровень: ${LEVELS[level] || level}.
Оцени ответ строго но справедливо.`;

  const raw = await callClaude(system, prompt);
  const clean = raw.replace(/```json|```/g, '').trim();
  return JSON.parse(clean);
}

/* ══════════════════════════════════════════════════════════
   SESSION STATE
══════════════════════════════════════════════════════════ */
let Session = {
  active: false,
  role: 'frontend',
  level: 'middle',
  total: 5,
  current: 0,
  questions: [],   // { question, topic, difficulty }
  answers: [],     // { answer, score, feedback, isWeak }
  topics: [],      // для дедупликации
  repeatMode: false,
  sessionId: null
};

/* ══════════════════════════════════════════════════════════
   APP CONTROLLER
══════════════════════════════════════════════════════════ */
const App = {

  /* ── Init ──────────────────────────────────────────────── */
  init() {
    StorageManager.applyTheme();

    const user = StorageManager.get('user');
    if (!user || !user.name || !user.role) {
      document.getElementById('screen-onboarding').style.display = 'flex';
      document.getElementById('app').style.display = 'none';
      this.initOnboarding();
    } else {
      document.getElementById('screen-onboarding').style.display = 'none';
      document.getElementById('app').style.display = 'flex';
      this.launch();
    }
  },

  launch() {
    this.initChipGroups();
    this.loadUserConfig();
    this.renderHome();
    this.checkApiKey();
  },

  /* ── Onboarding ────────────────────────────────────────── */
  initOnboarding() {
    document.getElementById('ob-submit').addEventListener('click', () => {
      const name   = document.getElementById('ob-name').value.trim();
      const role   = document.getElementById('ob-role').value;
      const level  = document.getElementById('ob-level').value;
      const apiKey = document.getElementById('ob-apikey').value.trim();
      const errEl  = document.getElementById('ob-error');

      if (!name || !role || !level) {
        errEl.textContent = 'Заполните все поля.';
        errEl.hidden = false;
        return;
      }
      errEl.hidden = true;

      StorageManager.save('user', { name, role, level });
      if (apiKey) StorageManager.save('api_key', apiKey);

      document.getElementById('screen-onboarding').style.display = 'none';
      document.getElementById('app').style.display = 'flex';
      this.launch();
    });
  },

  /* ── Config defaults ───────────────────────────────────── */
  loadUserConfig() {
    const user = StorageManager.get('user', {});
    const roleEl  = document.getElementById('cfg-role');
    const levelEl = document.getElementById('cfg-level');
    if (user.role  && roleEl)  roleEl.value  = user.role;
    if (user.level && levelEl) levelEl.value = user.level;
  },

  /* ── Chip groups ───────────────────────────────────────── */
  initChipGroups() {
    document.querySelectorAll('.chip-group').forEach(group => {
      group.addEventListener('click', e => {
        const chip = e.target.closest('.chip');
        if (!chip) return;
        group.querySelectorAll('.chip').forEach(c => c.classList.remove('is-selected'));
        chip.classList.add('is-selected');
      });
    });
  },

  getChipValue(groupId, defaultVal) {
    const sel = document.querySelector(`#${groupId} .chip.is-selected`);
    return sel ? sel.dataset.val : defaultVal;
  },

  /* ── API key banner ────────────────────────────────────── */
  checkApiKey() {
    const key = StorageManager.get('api_key', '');
    document.getElementById('apiKeyBanner').hidden = !!key;
  },

  /* ── Settings ──────────────────────────────────────────── */
  openSettings() {
    document.getElementById('settingsApiKey').value = StorageManager.get('api_key', '');
    const user = StorageManager.get('user', {});
    document.getElementById('settingsName').value = user.name || '';
    document.getElementById('settingsModal').showModal();
  },

  saveSettings() {
    const apiKey = document.getElementById('settingsApiKey').value.trim();
    const name   = document.getElementById('settingsName').value.trim();
    if (apiKey) StorageManager.save('api_key', apiKey);
    if (name) {
      const user = StorageManager.get('user', {});
      StorageManager.save('user', { ...user, name });
    }
    document.getElementById('settingsModal').close();
    this.checkApiKey();
    this.renderProfile();
  },

  /* ── Screen routing ────────────────────────────────────── */
  showScreen(name) {
    if (name !== 'session' && Session.active) {
      if (!confirm('Прервать текущую сессию?')) return;
      Session.active = false;
    }
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('is-active'));
    const el = document.getElementById(`screen-${name}`);
    if (el) el.classList.add('is-active');

    // nav tabs
    document.querySelectorAll('.top-nav-tab, .bottom-nav-item').forEach(t => {
      t.classList.toggle('is-active', t.dataset.screen === name);
    });

    if (name === 'history') this.renderHistory();
    if (name === 'profile') this.renderProfile();
    if (name === 'home')    this.renderHome();
  },

  goHome() {
    this.showScreen('home');
  },

  /* ── Home ──────────────────────────────────────────────── */
  renderHome() {
    const sessions = StorageManager.get('sessions', []);
    const recent = sessions.slice(-3).reverse();
    const listEl = document.getElementById('recentList');
    const blockEl = document.getElementById('recentBlock');

    if (!recent.length) {
      blockEl.innerHTML = '<p class="sub-title">Последние сессии</p>' +
        '<p style="color:var(--text-muted);font-size:0.9rem;">Пока сессий нет. Начните первую!</p>';
      return;
    }

    blockEl.innerHTML = '<p class="sub-title">Последние сессии</p>';
    const list = document.createElement('div');
    list.className = 'history-list';
    recent.forEach(s => {
      list.innerHTML += this._historyItemHTML(s);
    });
    blockEl.appendChild(list);
  },

  /* ── Session start ─────────────────────────────────────── */
  async startSession(repeatData) {
    const apiKey = StorageManager.get('api_key', '');
    if (!apiKey) {
      this.openSettings();
      return;
    }

    Session = {
      active: true,
      role:   document.getElementById('cfg-role').value,
      level:  document.getElementById('cfg-level').value,
      total:  parseInt(this.getChipValue('qCountChips', '5')),
      current: 0,
      questions: [],
      answers: [],
      topics: [],
      repeatMode: !!repeatData,
      repeatQuestions: repeatData ? repeatData.questions : null,
      sessionId: Date.now()
    };

    this.showScreen('session');
    document.getElementById('sessionLabel').textContent =
      `${ROLES[Session.role]} · ${LEVELS[Session.level]}`;
    this.updateProgress();
    await this.loadNextQuestion();
  },

  updateProgress() {
    const pct = Session.total > 0 ? (Session.current / Session.total) * 100 : 0;
    document.getElementById('sessionProgress').style.width = pct + '%';
    document.getElementById('sessionCounter').textContent =
      `${Session.current} / ${Session.total}`;
  },

  /* ── Load question ─────────────────────────────────────── */
  async loadNextQuestion() {
    // Reset UI
    document.getElementById('questionLoading').hidden = false;
    document.getElementById('questionCard').hidden = true;
    document.getElementById('answerSection').hidden = true;
    document.getElementById('feedbackSection').hidden = true;
    document.getElementById('answerInput').value = '';

    let q;
    try {
      if (Session.repeatMode && Session.repeatQuestions) {
        q = Session.repeatQuestions[Session.current];
      } else {
        q = await generateQuestion(
          Session.role, Session.level,
          null, Session.current, Session.total,
          Session.topics
        );
      }
    } catch (err) {
      this._handleApiError(err);
      return;
    }

    Session.questions.push(q);
    Session.topics.push(q.topic);

    // Show question
    document.getElementById('questionLoading').hidden = true;
    const metaEl = document.getElementById('questionMeta');
    metaEl.innerHTML = `
      <span class="badge badge-primary">${q.topic}</span>
      <span class="badge badge-neutral">
        <span class="diff-dot diff-${q.difficulty}"></span>
        ${diffLabel(q.difficulty)}
      </span>
      <span class="badge badge-neutral">Вопрос ${Session.current + 1}</span>
    `;
    document.getElementById('questionText').textContent = q.question;
    document.getElementById('questionCard').hidden = false;
    document.getElementById('answerSection').hidden = false;

    // Focus textarea
    setTimeout(() => document.getElementById('answerInput').focus(), 100);
  },

  /* ── Submit answer ─────────────────────────────────────── */
  async submitAnswer() {
    const answer = document.getElementById('answerInput').value.trim();
    const btn = document.getElementById('submitAnswerBtn');

    btn.textContent = 'Оцениваю…';
    btn.disabled = true;
    document.getElementById('answerSection').style.opacity = '0.6';
    document.getElementById('feedbackSection').hidden = false;
    document.getElementById('feedbackLoading').hidden = false;
    document.getElementById('feedbackText').textContent = '';

    const q = Session.questions[Session.current];
    let evaluation;
    try {
      evaluation = await evaluateAnswer(q.question, answer, Session.role, Session.level);
    } catch (err) {
      document.getElementById('feedbackLoading').hidden = true;
      this._handleApiError(err, true);
      btn.textContent = 'Отправить ответ';
      btn.disabled = false;
      document.getElementById('answerSection').style.opacity = '';
      return;
    }

    Session.answers.push({ answer, ...evaluation });

    // Render feedback
    document.getElementById('feedbackLoading').hidden = true;
    const scoreBar = document.getElementById('fbScoreBar');
    const scoreVal = document.getElementById('fbScoreVal');
    const pct = (evaluation.score / 10) * 100;
    scoreBar.style.width = pct + '%';
    scoreBar.style.background = scoreColor(evaluation.score);
    scoreVal.textContent = evaluation.score + '/10';
    scoreVal.style.color = scoreColor(evaluation.score);
    document.getElementById('feedbackText').textContent = evaluation.feedback;

    // Hide answer section, show next
    document.getElementById('answerSection').hidden = true;
    document.getElementById('answerSection').style.opacity = '';
    btn.textContent = 'Отправить ответ';
    btn.disabled = false;

    const isLast = Session.current >= Session.total - 1;
    const nextBtn = document.getElementById('nextQBtn');
    nextBtn.textContent = isLast ? 'Завершить сессию' : 'Следующий вопрос';

    Session.current++;
    this.updateProgress();
  },

  /* ── Next question / finish ────────────────────────────── */
  async nextQuestion() {
    if (Session.current >= Session.total) {
      this.finishSession();
      return;
    }
    await this.loadNextQuestion();
  },

  /* ── Abort ─────────────────────────────────────────────── */
  abortSession() {
    if (Session.answers.length > 0) {
      this.finishSession();
    } else {
      Session.active = false;
      this.showScreen('home');
    }
  },

  /* ── Finish & save ─────────────────────────────────────── */
  finishSession() {
    Session.active = false;
    const scores = Session.answers.map(a => a.score);
    const avg = scores.length
      ? Math.round((scores.reduce((s, n) => s + n, 0) / scores.length) * 10) / 10
      : 0;

    const weakTopics = Session.questions
      .filter((_, i) => Session.answers[i] && Session.answers[i].isWeak)
      .map(q => q.topic);

    const sessionData = {
      id:        Session.sessionId,
      ts:        Session.sessionId,
      role:      Session.role,
      level:     Session.level,
      total:     Session.total,
      answered:  Session.answers.length,
      avg,
      weakTopics,
      questions: Session.questions,
      answers:   Session.answers
    };

    const sessions = StorageManager.get('sessions', []);
    sessions.push(sessionData);
    StorageManager.save('sessions', sessions);

    this.renderResults(sessionData);
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('is-active'));
    document.getElementById('screen-results').classList.add('is-active');
    document.querySelectorAll('.top-nav-tab, .bottom-nav-item').forEach(t =>
      t.classList.remove('is-active'));
  },

  /* ── Results screen ────────────────────────────────────── */
  renderResults(s) {
    const circle = document.getElementById('resultCircle');
    circle.style.borderColor = scoreColor(s.avg);
    circle.style.background  = `color-mix(in srgb, ${scoreColor(s.avg)} 12%, transparent)`;
    document.getElementById('resultScore').textContent = s.avg;
    document.getElementById('resultScore').style.color = scoreColor(s.avg);

    const title = s.avg >= 8 ? 'Отличный результат! 🎉'
      : s.avg >= 5 ? 'Хорошее начало!'
      : 'Есть над чем работать.';
    document.getElementById('resultTitle').textContent = title;
    document.getElementById('resultSubtitle').textContent =
      `${ROLES[s.role]} · ${LEVELS[s.level]} · ${formatDate(s.ts)}`;

    document.getElementById('resultStats').innerHTML = `
      <div class="stat-card">
        <div class="stat-num">${s.answered}</div>
        <div class="stat-label">Вопросов отвечено</div>
      </div>
      <div class="stat-card">
        <div class="stat-num" style="color:${scoreColor(s.avg)}">${s.avg}</div>
        <div class="stat-label">Средняя оценка</div>
      </div>
      <div class="stat-card">
        <div class="stat-num">${s.weakTopics.length}</div>
        <div class="stat-label">Слабых тем</div>
      </div>
    `;

    const weakBlock = document.getElementById('weakBlock');
    if (s.weakTopics.length) {
      weakBlock.hidden = false;
      document.getElementById('weakTopics').innerHTML =
        s.weakTopics.map(t => `<span class="badge badge-danger">${t}</span>`).join('');
    } else {
      weakBlock.hidden = true;
    }

    // Questions review
    const reviewEl = document.getElementById('questionsReview');
    reviewEl.innerHTML = '<p class="sub-title">Разбор ответов</p>';
    s.questions.forEach((q, i) => {
      const a = s.answers[i];
      if (!a) return;
      reviewEl.innerHTML += `
        <div class="review-item">
          <div class="review-item-header">
            <span class="badge ${scoreBadgeClass(a.score)}">${a.score}/10</span>
            <p class="review-item-q">${q.question}</p>
          </div>
          <p class="review-item-answer">${a.answer || '(без ответа)'}</p>
          <div class="review-item-feedback">${a.feedback}</div>
        </div>`;
    });

    // store for repeat
    this._lastSession = s;
  },

  repeatSession() {
    if (!this._lastSession) return;
    const s = this._lastSession;
    document.getElementById('cfg-role').value  = s.role;
    document.getElementById('cfg-level').value = s.level;
    // set chip
    document.querySelectorAll('#qCountChips .chip').forEach(c => {
      c.classList.toggle('is-selected', c.dataset.val == s.total);
    });
    this.startSession(s);
  },

  /* ── History ───────────────────────────────────────────── */
  renderHistory() {
    const sessions = StorageManager.get('sessions', []).reverse();
    const el = document.getElementById('historyList');
    if (!sessions.length) {
      el.innerHTML = `<div class="empty-state">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
             stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"
             style="width:3rem;height:3rem;">
          <title>Пусто</title><circle cx="12" cy="12" r="10"/><line x1="8" y1="15" x2="16" y2="15"/>
          <line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/>
        </svg>
        <p>Сессий пока нет</p>
      </div>`;
      return;
    }
    el.innerHTML = sessions.map(s => this._historyItemHTML(s)).join('');
  },

  _historyItemHTML(s) {
    return `
      <div class="history-item" onclick="App._openHistorySession(${s.id})">
        <div style="font-size:1.5rem;line-height:1;color:${scoreColor(s.avg)};font-weight:800;min-width:2.5rem;text-align:center;">${s.avg}</div>
        <div class="history-item-info">
          <div class="history-item-title">${ROLES[s.role] || s.role} · ${LEVELS[s.level] || s.level}</div>
          <div class="history-item-meta">${formatDate(s.ts)} · ${s.answered} вопросов</div>
        </div>
        <span class="badge ${scoreBadgeClass(s.avg)}">${s.avg >= 8 ? 'Отлично' : s.avg >= 5 ? 'Хорошо' : 'Слабо'}</span>
      </div>`;
  },

  _openHistorySession(id) {
    const sessions = StorageManager.get('sessions', []);
    const s = sessions.find(x => x.id === id);
    if (!s) return;
    this._lastSession = s;
    this.renderResults(s);
    document.querySelectorAll('.screen').forEach(el => el.classList.remove('is-active'));
    document.getElementById('screen-results').classList.add('is-active');
    document.querySelectorAll('.top-nav-tab, .bottom-nav-item').forEach(t =>
      t.classList.remove('is-active'));
  },

  /* ── Profile ───────────────────────────────────────────── */
  renderProfile() {
    const user = StorageManager.get('user', {});
    const sessions = StorageManager.get('sessions', []);

    // Avatar
    const initial = (user.name || '?')[0].toUpperCase();
    document.getElementById('profileAvatar').textContent = initial;
    document.getElementById('profileName').textContent = user.name || '—';
    document.getElementById('profileRoleLevel').textContent =
      `${ROLES[user.role] || '—'} · ${LEVELS[user.level] || '—'}`;

    const totalSessions = sessions.length;
    const totalQ = sessions.reduce((s, x) => s + (x.answered || 0), 0);
    const avgAll = totalSessions
      ? Math.round((sessions.reduce((s, x) => s + x.avg, 0) / totalSessions) * 10) / 10
      : 0;

    document.getElementById('profileStatsMini').innerHTML = `
      <div class="profile-stat-mini"><div class="n">${totalSessions}</div><div class="l">Сессий</div></div>
      <div class="profile-stat-mini"><div class="n">${totalQ}</div><div class="l">Вопросов</div></div>
      <div class="profile-stat-mini"><div class="n" style="color:${scoreColor(avgAll)}">${avgAll || '—'}</div><div class="l">Ср. оценка</div></div>
      <div class="profile-stat-mini"><div class="n">${this._bestStreak(sessions)}</div><div class="l">Серия дней</div></div>
    `;

    // Best topic
    const topicScores = {};
    sessions.forEach(s => {
      s.questions.forEach((q, i) => {
        const a = s.answers[i];
        if (!a) return;
        if (!topicScores[q.topic]) topicScores[q.topic] = { sum: 0, count: 0 };
        topicScores[q.topic].sum   += a.score;
        topicScores[q.topic].count += 1;
      });
    });
    const topics = Object.entries(topicScores)
      .map(([t, v]) => ({ topic: t, avg: v.sum / v.count }))
      .sort((a, b) => b.avg - a.avg);

    const bestEl = document.getElementById('profileBestTopic');
    if (topics.length) {
      bestEl.innerHTML = topics.slice(0, 5).map(t =>
        `<span class="badge ${scoreBadgeClass(t.avg)}" style="margin:0.2rem;">${t.topic} ${t.avg.toFixed(1)}</span>`
      ).join('');
    } else {
      bestEl.textContent = 'Нет данных';
    }

    this.renderChart(sessions);
  },

  _bestStreak(sessions) {
    if (!sessions.length) return 0;
    const days = [...new Set(sessions.map(s =>
      new Date(s.ts).toDateString()
    ))].sort();
    let streak = 1, max = 1;
    for (let i = 1; i < days.length; i++) {
      const diff = (new Date(days[i]) - new Date(days[i-1])) / 86400000;
      streak = diff <= 1 ? streak + 1 : 1;
      if (streak > max) max = streak;
    }
    return max;
  },

  /* ── SVG Progress Chart ─────────────────────────────────── */
  renderChart(sessions) {
    const svg = document.getElementById('progressChart');
    const W = 520, H = 200, PAD = 36;

    if (!sessions.length) {
      svg.innerHTML = `<text x="${W/2}" y="${H/2}" text-anchor="middle"
        fill="var(--text-muted)" font-size="13" font-family="system-ui">
        Нет данных для графика
      </text>`;
      return;
    }

    const data = sessions.slice(-20).map((s, i) => ({
      x: i,
      y: s.avg,
      label: `${ROLES[s.role]?.slice(0,3) || '?'} ${s.avg}`
    }));

    const n = data.length;
    const minY = 0, maxY = 10;
    const innerW = W - PAD * 2;
    const innerH = H - PAD * 2;

    const px = i => PAD + (n === 1 ? innerW / 2 : (i / (n - 1)) * innerW);
    const py = v => PAD + innerH - ((v - minY) / (maxY - minY)) * innerH;

    // Grid lines
    let grid = '';
    [0, 2, 4, 6, 8, 10].forEach(v => {
      const y = py(v);
      grid += `<line x1="${PAD}" y1="${y}" x2="${W - PAD}" y2="${y}"
        stroke="var(--border)" stroke-width="1" stroke-dasharray="4 3"/>
        <text x="${PAD - 6}" y="${y + 4}" text-anchor="end"
          fill="var(--text-faint)" font-size="10" font-family="system-ui">${v}</text>`;
    });

    // Area fill
    const pts = data.map((d, i) => `${px(i)},${py(d.y)}`).join(' ');
    const areaPath = `M ${px(0)} ${py(data[0].y)} ` +
      data.slice(1).map((d, i) => `L ${px(i+1)} ${py(d.y)}`).join(' ') +
      ` L ${px(n-1)} ${py(0)} L ${px(0)} ${py(0)} Z`;

    // Line path
    const linePath = `M ${px(0)} ${py(data[0].y)} ` +
      data.slice(1).map((d, i) => `L ${px(i+1)} ${py(d.y)}`).join(' ');

    // Dots
    const dots = data.map((d, i) => {
      const cx = px(i), cy = py(d.y);
      const col = scoreColor(d.y);
      return `<circle cx="${cx}" cy="${cy}" r="5" fill="${col}" stroke="var(--surface)" stroke-width="2">
        <title>Сессия ${i+1}: ${d.y}/10</title>
      </circle>`;
    }).join('');

    svg.innerHTML = `
      <defs>
        <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--primary)" stop-opacity="0.25"/>
          <stop offset="100%" stop-color="var(--primary)" stop-opacity="0"/>
        </linearGradient>
      </defs>
      ${grid}
      <path d="${areaPath}" fill="url(#areaGrad)"/>
      <path d="${linePath}" fill="none" stroke="var(--primary)" stroke-width="2.5"
        stroke-linecap="round" stroke-linejoin="round"/>
      ${dots}
    `;
  },

  /* ── Error handling ────────────────────────────────────── */
  _handleApiError(err, inline = false) {
    console.error(err);
    if (err.message === 'NO_KEY') {
      this.openSettings();
      return;
    }
    const msg = `Ошибка API: ${err.message}`;
    if (inline) {
      const fbText = document.getElementById('feedbackText');
      if (fbText) { fbText.textContent = msg; fbText.style.color = 'var(--danger)'; }
    } else {
      document.getElementById('questionLoading').innerHTML =
        `<p style="padding:1rem;color:var(--danger);font-size:0.9rem;">${msg}</p>`;
    }
  }
};

/* ── Boot ───────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => App.init());
