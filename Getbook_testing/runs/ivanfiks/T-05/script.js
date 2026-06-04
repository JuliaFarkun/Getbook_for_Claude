/* ============================================================
   script.js — StorageManager + тема + навигация + форма
   ============================================================ */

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

  applyTheme(defaultTheme = 'sand-coral-light') {
    const theme = this.get('theme', defaultTheme);
    document.documentElement.setAttribute('data-theme', theme);
    return theme;
  }
};

/* ── ТЕМА ── */
function initThemeToggle() {
  const btn = document.getElementById('themeToggle');
  if (!btn) return;

  // Применить сохранённую тему
  let current = StorageManager.applyTheme('sand-coral-light');

  btn.addEventListener('click', () => {
    current = current === 'sand-coral-light' ? 'sand-coral-dark' : 'sand-coral-light';
    document.documentElement.setAttribute('data-theme', current);
    StorageManager.save('theme', current);
  });
}

/* ── МОБИЛЬНАЯ НАВИГАЦИЯ ── */
function initNav() {
  const toggle = document.querySelector('.nav-toggle');
  const menu = document.querySelector('#nav-menu');
  if (!toggle || !menu) return;

  toggle.addEventListener('click', () => {
    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!expanded));
    menu.classList.toggle('is-open');
  });

  // Закрыть меню при клике на ссылку
  menu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      menu.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });
}

/* ── ФОРМА ── */
function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());

    const btn = form.querySelector('button[type="submit"]');
    const errorEl = document.getElementById('formError');
    const successEl = document.getElementById('formSuccess');
    const originalHTML = btn.innerHTML;

    // Базовая валидация
    if (!data.name.trim() || !data.email.trim() || !data.message.trim()) {
      if (errorEl) {
        errorEl.textContent = 'Пожалуйста, заполните все поля.';
        errorEl.hidden = false;
      }
      return;
    }

    if (errorEl) {
      errorEl.hidden = true;
      errorEl.textContent = '';
    }

    btn.innerHTML = 'Отправка...';
    btn.disabled = true;

    // Имитация отправки
    await new Promise(resolve => setTimeout(resolve, 1100));

    // Сохранить данные
    StorageManager.save('last_contact', { name: data.name, email: data.email, time: Date.now() });

    // Показать успех
    form.hidden = true;
    if (successEl) successEl.hidden = false;

    btn.innerHTML = originalHTML;
    btn.disabled = false;
    form.reset();
  });
}

/* ── АНИМАЦИЯ ПОЯВЛЕНИЯ ── */
function initFadeIn() {
  const els = document.querySelectorAll('.gallery-item, .stat, .about-text, .hero-text, .hero-visual');
  if (!('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  els.forEach((el, i) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(18px)';
    el.style.transition = `opacity 0.55s ease ${i * 0.04}s, transform 0.55s ease ${i * 0.04}s`;
    observer.observe(el);
  });

  // Добавить CSS-класс для видимых
  document.head.insertAdjacentHTML('beforeend', `
    <style>
      .is-visible { opacity: 1 !important; transform: translateY(0) !important; }
    </style>
  `);
}

/* ── СТАРТ ── */
document.addEventListener('DOMContentLoaded', () => {
  initThemeToggle();
  initNav();
  initContactForm();
  initFadeIn();
});
