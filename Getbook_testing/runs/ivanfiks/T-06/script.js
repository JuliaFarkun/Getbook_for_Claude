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

function initBookingForm() {
  const form = document.getElementById('bookingForm');
  if (!form) return;

  const btn = form.querySelector('button[type="submit"]');
  const errorEl = document.getElementById('formError');
  const successEl = document.getElementById('formSuccess');
  const originalText = btn.textContent;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const data = {
      name: form.name.value.trim(),
      email: form.email.value.trim(),
      message: form.message.value.trim()
    };

    if (errorEl) {
      errorEl.hidden = true;
      errorEl.textContent = '';
    }

    if (!data.name || !data.email || !data.message) {
      if (errorEl) {
        errorEl.textContent = 'Пожалуйста, заполните все поля.';
        errorEl.hidden = false;
      }
      return;
    }

    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRe.test(data.email)) {
      if (errorEl) {
        errorEl.textContent = 'Введите корректный email-адрес.';
        errorEl.hidden = false;
      }
      return;
    }

    btn.textContent = 'Отправляем…';
    btn.disabled = true;

    await new Promise(resolve => setTimeout(resolve, 1200));

    StorageManager.save('last_booking', { ...data, ts: Date.now() });

    form.hidden = true;
    if (successEl) successEl.hidden = false;

    btn.textContent = originalText;
    btn.disabled = false;
    form.reset();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  StorageManager.applyTheme('sand-coral-light');
  initNav();
  initBookingForm();
});
