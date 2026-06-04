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

  applyTheme(defaultTheme = 'neutral-mint-dark') {
    const theme = this.get('theme', defaultTheme);
    document.documentElement.setAttribute('data-theme', theme);
  }
};

function initNav() {
  const toggle = document.querySelector('.nav-toggle');
  const menu = document.querySelector('#nav-menu');
  if (!toggle || !menu) return;

  toggle.addEventListener('click', () => {
    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!expanded));
    menu.classList.toggle('is-open');
  });

  menu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      menu.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });
}

function initFormHandler() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());

    const btn = form.querySelector('button[type="submit"]');
    const errorEl = document.getElementById('formError');
    const successEl = document.getElementById('formSuccess');
    const originalText = btn.textContent;

    if (!data.name.trim() || !data.phone.trim()) {
      if (errorEl) {
        errorEl.textContent = 'Пожалуйста, укажите имя и телефон.';
        errorEl.hidden = false;
      }
      return;
    }

    if (errorEl) {
      errorEl.hidden = true;
      errorEl.textContent = '';
    }

    btn.textContent = 'Отправка…';
    btn.disabled = true;

    StorageManager.save('last_inquiry', {
      name: data.name,
      phone: data.phone,
      topic: data.topic,
      ts: Date.now()
    });

    await new Promise(resolve => setTimeout(resolve, 1100));

    form.hidden = true;
    if (successEl) successEl.hidden = false;

    btn.textContent = originalText;
    btn.disabled = false;
    form.reset();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  StorageManager.applyTheme('neutral-mint-dark');
  initNav();
  initFormHandler();
});
