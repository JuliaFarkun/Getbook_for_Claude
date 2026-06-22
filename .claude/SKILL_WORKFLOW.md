# SKILL: Быстрое построение воркфлоу

**Назначение:** Скилл для быстрого старта нового проекта — от ТЗ до готовой файловой структуры за минимальное количество шагов.

---

## Алгоритм воркфлоу (3 шага)

### 1. Разбор ТЗ
Прочитать ТЗ и автоматически определить:

| Параметр | Источник по умолчанию |
|----------|-----------------------|
| Цветовая схема | Sand + Coral (`sand-coral-light`) из `rules/CORE_STYLE.md` |
| Шрифты | `system-ui` / `-apple-system` |
| Иконки | Inline SVG по `rules/SVG_ICON_GUIDE.md` |
| Формы | Шаблон из `rules/SKILL_FORMS_LOGIC.md` |
| Хранилище | `StorageManager` с префиксом `gb_` из `rules/SKILL_STORAGE_LOGIC.md` |
| SEO | Обязательный набор из `rules/SKILL_SEO.md` |
| Навигация | Адаптивная из `rules/MICRO_PATTERNS.md` |

Спросить только то, чего нет в ТЗ и нет в скиллах (название, цель, нестандартные секции).

### 2. Вывод плана
Сформировать и показать план одним блоком:

```
## План
- Название: [...]
- Тема: [схема + ключ]
- Секции: [hero / features / pricing / form / footer]
- Файлы:
    index.html
    styles/variables.css
    styles/layout.css
    styles/components.css
    script.js
- Особенности: [что нестандартное]
```

Ждать подтверждения. Не начинать код до «ок».

### 3. Генерация файлов
После подтверждения — выдать все файлы в правильной структуре:

```
index.html              ← разметка + подключения
styles/
  variables.css         ← :root, темы из CORE_STYLE.md
  layout.css            ← сетка, секции, контейнеры
  components.css        ← кнопки, карточки, формы, nav
script.js               ← StorageManager + логика
```

---

## Быстрые шаблоны

### Минимальный `index.html`
```html
<!DOCTYPE html>
<html lang="ru" data-theme="sand-coral-light">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Название сайта</title>
  <meta name="description" content="Описание." />
  <meta property="og:title" content="Название сайта" />
  <meta property="og:description" content="Описание." />
  <meta property="og:type" content="website" />
  <meta property="og:locale" content="ru_RU" />
  <link rel="stylesheet" href="styles/variables.css" />
  <link rel="stylesheet" href="styles/layout.css" />
  <link rel="stylesheet" href="styles/components.css" />
</head>
<body>
  <!-- секции -->
  <script src="script.js" defer></script>
</body>
</html>
```

### Минимальный `styles/variables.css`
```css
/* Скопировать нужную схему из rules/CORE_STYLE.md */
:root,
html[data-theme="sand-coral-light"] {
  --font-main: system-ui, -apple-system, sans-serif;
  --bg: #fff8f2;
  --surface: #ffffff;
  --surface-muted: #fff1e8;
  --text: #2f261f;
  --text-muted: #6b5f55;
  --primary: #f97360;
  --primary-contrast: #ffffff;
  --border: #f1ddd1;
  --success: #22a06b;
  --warning: #d97706;
  --danger: #e11d48;
  --shadow: 0 12px 24px rgba(77, 46, 31, 0.10);
}
```

### Минимальный `script.js`
```javascript
const StorageManager = {
  save(key, value) {
    try { localStorage.setItem(`gb_${key}`, JSON.stringify(value)); return true; }
    catch (e) { console.error('Storage Save Error:', e); return false; }
  },
  get(key, defaultValue = null) {
    try {
      const item = localStorage.getItem(`gb_${key}`);
      return item ? JSON.parse(item) : defaultValue;
    } catch (e) { console.error('Storage Get Error:', e); return defaultValue; }
  },
  applyTheme(defaultTheme = 'sand-coral-light') {
    const theme = this.get('theme', defaultTheme);
    document.documentElement.setAttribute('data-theme', theme);
  }
};

document.addEventListener('DOMContentLoaded', () => {
  StorageManager.applyTheme();
});
```

---

## Формы в `styles/components.css`

При стилях `.form-success` / `.form-error` — **только** паттерн из `rules/SKILL_FORMS_LOGIC.md` (`[hidden]` + `:not([hidden])`). Иначе плашка успеха видна до отправки.

---

## Чеклист воркфлоу

- [ ] ТЗ прочитано, параметры из скиллов применены автоматически
- [ ] Вопросы заданы только про недостающее (одним блоком)
- [ ] План выведен и подтверждён
- [ ] Все 5 файлов сгенерированы
- [ ] SEO/OG присутствует
- [ ] `StorageManager.applyTheme()` вызван при загрузке
