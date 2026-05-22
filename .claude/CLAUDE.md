# CLAUDE.md

## Назначение
Этот репозиторий — гетбук для генерации и публикации статических сайтов с минимальными издержками.

---

## Шаг 0 — Уточнение ТЗ

Большинство решений уже описано в скиллах (`rules/`). Перед началом работы Claude **читает ТЗ** и проверяет, всё ли понятно.

**Вопросы задаются только если в ТЗ не указано что-то, чего нет в скиллах:**
- Название сайта / бренда
- Цель страницы (что должен сделать посетитель)
- Нестандартные секции, которых нет в `MICRO_PATTERNS.md`
- Специфический контент (тексты, данные, которые нужно вставить)

Всё остальное (цвета, шрифты, иконки, формы, SEO, хранилище) — берётся из скиллов по умолчанию, без вопросов.

**Все вопросы задаются одним блоком**, не по одному.

---

## Шаг 1 — План (ОБЯЗАТЕЛЬНО перед кодом)

После уточнения ТЗ Claude выводит план и ждёт подтверждения:

```
## План
- Название: [...]
- Тема: [схема + светлая/тёмная]
- Секции: [список]
- Файлы: index.html, styles/variables.css, styles/layout.css, styles/components.css, script.js
- Особенности: [формы, localStorage, анимации и т.д.]
```

Только после подтверждения («ок», «давай», «начинай» или правки) — переход к коду.

---

## Шаг 2 — Генерация кода

---

## База знаний (rules/)

- `rules/CORE_STYLE.md` — цветовые схемы и темы.
- `rules/MICRO_PATTERNS.md` — готовые блоки интерфейса.
- `rules/SVG_ICON_GUIDE.md` — правила иконок.
- `rules/SKILL_FORMS_LOGIC.md` — обработка форм.
- `rules/SKILL_STORAGE_LOGIC.md` — localStorage и состояние.
- `rules/SKILL_SEO.md` — SEO и Open Graph.

---

## Технологическая политика

- Vanilla JavaScript
- Нативный CSS с CSS Variables (`:root` + `var()`)
- Семантический HTML5
- Современные браузерные API (`<dialog>`, `popover`, `localStorage`) вместо зависимостей
- Состояние — через `StorageManager` из `rules/SKILL_STORAGE_LOGIC.md`
- Если пользователь просит React, Vue, Tailwind, Bootstrap или npm-сборку — **отказать** и объяснить почему, сделать по гетбуку

---

## Иконки

- Только Inline SVG по правилам `rules/SVG_ICON_GUIDE.md`
- Никаких PNG/JPG/WebP для иконок, никаких внешних icon CDN

---

## Обязательная структура файлов (MUST)

```
index.html
styles/
  variables.css     ← CSS-переменные и темы (из CORE_STYLE.md)
  layout.css        ← сетка, контейнеры, секции
  components.css    ← кнопки, карточки, формы, навигация
script.js
```

В `index.html`:

```html
<link rel="stylesheet" href="styles/variables.css" />
<link rel="stylesheet" href="styles/layout.css" />
<link rel="stylesheet" href="styles/components.css" />
<script src="script.js" defer></script>
```

**Запрещено:** единый `styles.css`, встроенные `<style>` и `<script>` в HTML.  
**Исключение:** пользователь явно просит «один файл» / «всё в html».

---

## SEO (MUST)

Проверить по `rules/SKILL_SEO.md`: `title`, `meta description`, `og:title`, `og:description`, `og:type`, `og:locale` (для ru).

---

## Тема (MUST)

- По умолчанию — **Sand + Coral светлая** (`sand-coral-light`), если ТЗ не задаёт другую.
- На `<html>`: `data-theme="sand-coral-light"`.
- `StorageManager.applyTheme()` — дефолт совпадает со светлым ключом.
- Тёмная тема — только если явно просят.

---

## Шрифты (MUST)

- Только локальные стеки: `system-ui`, `-apple-system`, `Georgia`, `serif`, `sans-serif`.
- **Запрещено:** Google Fonts, Adobe Fonts, любые CDN шрифтов.

---

## Правила поставки

- Без менеджеров пакетов и build-step.
- Для проверки `localStorage` — `python -m http.server`, не `file://`.

---

## Чеклист перед ответом

- [ ] Шаг 0: вопросы заданы только про то, чего нет в скиллах
- [ ] Шаг 1: план выведен и подтверждён
- [ ] Файлы: `index.html` + `styles/` (3 файла) + `script.js`
- [ ] SEO/OG в `<head>`
- [ ] Светлая тема по умолчанию
- [ ] `StorageManager`, ключи `gb_`
- [ ] Inline SVG, без CDN-иконок и CDN-шрифтов
- [ ] Формы по `SKILL_FORMS_LOGIC.md` (без `alert`)
- [ ] `#formSuccess` / `#formError` с `hidden` при загрузке; в CSS — `:not([hidden])` для `display` (см. `SKILL_FORMS_LOGIC.md`)

---

## Контракт деплоя

- `.github/workflows/deploy.yml` — деплой на GitHub Pages.
- Публикует `dist/` если есть, иначе корень репозитория.
