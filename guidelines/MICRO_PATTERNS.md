# MICRO_PATTERNS

Мини-библиотека стандартных блоков на чистом HTML/CSS без фреймворков.

## 1) Адаптивная навигация

### HTML

```html
<header class="site-header">
  <nav class="nav container">
    <a class="brand" href="#">NovaSite</a>

    <button class="nav-toggle" aria-expanded="false" aria-controls="nav-menu">
      <span class="sr-only">Открыть меню</span>
      <span></span>
      <span></span>
      <span></span>
    </button>

    <ul id="nav-menu" class="nav-menu">
      <li><a href="#features">Преимущества</a></li>
      <li><a href="#pricing">Тарифы</a></li>
      <li><a href="#faq">FAQ</a></li>
      <li><a class="btn" href="#start">Начать</a></li>
    </ul>
  </nav>
</header>
```

### CSS

```css
*,
*::before,
*::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  background: var(--bg);
  color: var(--text);
  font: 400 16px/1.5 var(--font-main);
}

.container {
  width: min(1120px, 100% - 2rem);
  margin-inline: auto;
}

.site-header {
  position: sticky;
  top: 0;
  z-index: 10;
  background: var(--surface);
  background: color-mix(in srgb, var(--surface) 92%, transparent);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid var(--border);
}

.nav {
  min-height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.brand {
  color: var(--text);
  font-weight: 700;
  text-decoration: none;
}

.nav-menu {
  list-style: none;
  display: flex;
  align-items: center;
  gap: 1rem;
  margin: 0;
  padding: 0;
}

.nav-menu a {
  color: var(--text);
  text-decoration: none;
}

.btn {
  display: inline-block;
  padding: 0.6rem 0.95rem;
  border-radius: 0.6rem;
  background: var(--primary);
  color: var(--primary-contrast) !important;
}

.nav-toggle {
  display: none;
  width: 42px;
  height: 42px;
  border: 1px solid var(--border);
  border-radius: 0.6rem;
  background: var(--surface);
  padding: 0.55rem;
  cursor: pointer;
}

.nav-toggle span {
  display: block;
  height: 2px;
  background: var(--text);
  margin: 0.25rem 0;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  border: 0;
}

@media (max-width: 820px) {
  .nav-toggle {
    display: block;
  }

  .nav-menu {
    position: absolute;
    left: 0;
    right: 0;
    top: 64px;
    display: none;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.75rem;
    padding: 1rem;
    background: var(--surface);
    border-bottom: 1px solid var(--border);
  }

  .nav-menu.is-open {
    display: flex;
  }
}
```

### JS

```html
<script>
  const toggle = document.querySelector(".nav-toggle");
  const menu = document.querySelector("#nav-menu");

  toggle?.addEventListener("click", () => {
    const expanded = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!expanded));
    menu.classList.toggle("is-open");
  });
</script>
```

---

## 2) Hero-секция

### HTML

```html
<section class="hero">
  <div class="container hero-grid">
    <div>
      <p class="eyebrow">Vanilla stack</p>
      <h1>Собирайте лендинги быстрее без фреймворков</h1>
      <p class="hero-text">
        Готовая визуальная база, микро-паттерны и понятные инструкции для генерации.
      </p>
      <div class="hero-actions">
        <a class="btn" href="#start">Запустить</a>
        <a class="btn btn-ghost" href="#docs">Документация</a>
      </div>
    </div>
    <div class="hero-card">
      <strong>Core UI</strong>
      <p>Token-friendly, lightweight, zero heavy deps.</p>
    </div>
  </div>
</section>
```

### CSS

```css
*,
*::before,
*::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

.hero {
  padding: clamp(3rem, 7vw, 6rem) 0;
}

.hero-grid {
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  gap: clamp(1.2rem, 3vw, 2.5rem);
  align-items: center;
}

.eyebrow {
  margin: 0 0 0.75rem;
  color: var(--primary);
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  font-size: 0.8rem;
}

.hero h1 {
  margin: 0;
  line-height: 1.1;
  font-size: clamp(1.9rem, 5vw, 3.2rem);
}

.hero-text {
  color: var(--text-muted);
  max-width: 62ch;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-top: 1.25rem;
}

.btn-ghost {
  background: transparent;
  color: var(--text) !important;
  border: 1px solid var(--border);
}

.hero-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 1rem;
  padding: 1.25rem;
  box-shadow: var(--shadow);
}

@media (max-width: 900px) {
  .hero-grid {
    grid-template-columns: 1fr;
  }
}
```

---

## 3) Сетка преимуществ

### HTML

```html
<section id="features" class="features">
  <div class="container">
    <h2>Почему это удобно</h2>

    <div class="feature-grid">
      <article class="feature-card">
        <h3>Чистый стек</h3>
        <p>HTML/CSS/JS без лишних подключений и build-step.</p>
      </article>
      <article class="feature-card">
        <h3>Скорость генерации</h3>
        <p>Повторно используемые паттерны сокращают промпт и токены.</p>
      </article>
      <article class="feature-card">
        <h3>Публичный запуск</h3>
        <p>Проекты готовы к деплою на GitHub Pages.</p>
      </article>
      <article class="feature-card">
        <h3>Гибкая тема</h3>
        <p>Переключение светлой/тёмной палитры через CSS-переменные.</p>
      </article>
      <article class="feature-card">
        <h3>SVG-first</h3>
        <p>Иконки генерируются кодом, без внешних картинок.</p>
      </article>
      <article class="feature-card">
        <h3>Масштабируемость</h3>
        <p>Блоки легко собирать в новые страницы и лендинги.</p>
      </article>
    </div>
  </div>
</section>
```

### CSS

```css
*,
*::before,
*::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

.features {
  padding: clamp(2.5rem, 5vw, 4.5rem) 0;
}

.features h2 {
  margin: 0 0 1.2rem;
  font-size: clamp(1.4rem, 3.4vw, 2rem);
}

.feature-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
}

.feature-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 0.9rem;
  padding: 1rem;
  box-shadow: var(--shadow);
}

.feature-card h3 {
  margin-top: 0;
  margin-bottom: 0.4rem;
}

.feature-card p {
  margin: 0;
  color: var(--text-muted);
}

@media (max-width: 980px) {
  .feature-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 620px) {
  .feature-grid {
    grid-template-columns: 1fr;
  }
}
```

## Правила использования в Getbook

- Каждый паттерн самодостаточный и не требует менеджера пакетов.
- Цвета должны идти только из `CORE_STYLE.md` через переменные.
- По умолчанию использовать семантическую разметку (`header`, `nav`, `section`, `article`).
- Для интерактива максимум 10-20 строк Vanilla JS, без библиотек.
- Для блоков с `backdrop-filter` всегда задавать запасной `background`.
