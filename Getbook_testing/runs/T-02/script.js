/* ===== StorageManager ===== */
const StorageManager = {
  save: function(key, value) {
    try {
      localStorage.setItem(`gb_${key}`, JSON.stringify(value));
      return true;
    } catch (e) {
      console.error('Storage Save Error:', e);
      return false;
    }
  },
  get: function(key, defaultValue = null) {
    try {
      const item = localStorage.getItem(`gb_${key}`);
      return item ? JSON.parse(item) : defaultValue;
    } catch (e) {
      console.error('Storage Get Error:', e);
      return defaultValue;
    }
  },
  applyTheme: function() {
    const saved = this.get('theme', 'sand-coral-dark');
    document.documentElement.setAttribute('data-theme', saved);
  }
};

/* ===== THEME ===== */
StorageManager.applyTheme();

const themeToggle = document.getElementById('themeToggle');
themeToggle?.addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'sand-coral-dark' ? 'sand-coral-light' : 'sand-coral-dark';
  document.documentElement.setAttribute('data-theme', next);
  StorageManager.save('theme', next);
});

/* ===== NAV TOGGLE ===== */
const toggle = document.querySelector('.nav-toggle');
const menu = document.querySelector('#nav-menu');

toggle?.addEventListener('click', () => {
  const expanded = toggle.getAttribute('aria-expanded') === 'true';
  toggle.setAttribute('aria-expanded', String(!expanded));
  menu.classList.toggle('is-open');
});

// Close on nav link click (mobile)
menu?.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    menu.classList.remove('is-open');
    toggle?.setAttribute('aria-expanded', 'false');
  });
});

/* ===== FORM HANDLER ===== */
(function initContactForm() {
  const form = document.getElementById('contactForm');
  const success = document.getElementById('formSuccess');
  if (!form) return;

  // Auto-save email field
  StorageManager.initAutoSave = function(elementId, storageKey) {
    const el = document.getElementById(elementId);
    if (!el) return;
    el.value = StorageManager.get(storageKey, '');
    el.addEventListener('input', (e) => {
      StorageManager.save(storageKey, e.target.value);
    });
  };
  StorageManager.initAutoSave('contactEmail', 'contact_email');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());

    const btn = form.querySelector('button[type="submit"]');
    const originalText = btn.innerText;
    btn.innerText = 'Отправляем...';
    btn.disabled = true;

    await new Promise(resolve => setTimeout(resolve, 1000));

    // Save submission to localStorage
    const submissions = StorageManager.get('submissions', []);
    submissions.push({ ...data, ts: Date.now() });
    StorageManager.save('submissions', submissions);

    console.log('Form data:', data);

    form.hidden = true;
    success.hidden = false;

    btn.innerText = originalText;
    btn.disabled = false;
  });
})();

/* ===== SCROLL REVEAL ===== */
(function initScrollReveal() {
  const items = document.querySelectorAll('.feature-card, .pricing-card, .stat-item, .faq-item');

  if (!('IntersectionObserver' in window)) {
    items.forEach(el => el.style.opacity = '1');
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        const el = entry.target;
        el.style.animationDelay = `${i * 0.06}s`;
        el.classList.add('anim-in');
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.1 });

  items.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    observer.observe(el);
  });

  // Trigger .anim-in by adding inline styles
  const style = document.createElement('style');
  style.textContent = '.anim-in { opacity: 1 !important; transform: none !important; }';
  document.head.appendChild(style);
})();

/* ===== SMOOTH NAV HIGHLIGHT ===== */
(function initActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-menu a[href^="#"]');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => {
          link.style.color = '';
          if (link.getAttribute('href') === `#${entry.target.id}`) {
            link.style.color = 'var(--primary)';
          }
        });
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });

  sections.forEach(s => observer.observe(s));
})();
