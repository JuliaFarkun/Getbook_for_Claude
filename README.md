# Getbook: Web Claude

## Цель
Система инструкций для Claude, чтобы генерировать сайты по краткому ТЗ с автоматической публикацией на GitHub Pages.

## Быстрый старт

Подробная инструкция по настройке — в [`WORKFLOW_SETUP.md`](WORKFLOW_SETUP.md).

Кратко:
1. Создать проект в Claude → вставить содержимое `.claude/CLAUDE.md` в Project Instructions.
2. Загрузить все файлы из `.claude/rules/` и `.claude/SKILL_WORKFLOW.md` в Project Knowledge.
3. Написать ТЗ — Claude сама выведет план и сгенерирует файлы.

---

## Структура репозитория

```
.claude/
  CLAUDE.md               ← главные инструкции (вставить в Project Instructions)
  SKILL_WORKFLOW.md       ← скилл быстрого построения воркфлоу
  settings.json           ← разрешённые и запрещённые команды
  rules/
    CORE_STYLE.md         ← цветовые схемы и CSS-переменные
    MICRO_PATTERNS.md     ← готовые блоки интерфейса
    SVG_ICON_GUIDE.md     ← правила иконок
    SKILL_FORMS_LOGIC.md  ← обработка форм
    SKILL_STORAGE_LOGIC.md← localStorage и состояние
    SKILL_SEO.md          ← SEO и Open Graph
  scripts/
    project-shortcut.ps1  ← инициализация и сброс проекта
.github/
  workflows/
    deploy.yml            ← деплой на GitHub Pages
.gitignore
WORKFLOW_SETUP.md         ← инструкция по настройке воркфлоу
README.md
```

---

## Воркфлоу Claude (3 шага)

1. **Уточнение** — Claude читает ТЗ, берёт всё что можно из скиллов, спрашивает только недостающее одним блоком.
2. **План** — выводит структурированный план и ждёт подтверждения.
3. **Код** — генерирует файлы в правильной структуре.

### Структура генерируемого проекта

```
index.html
styles/
  variables.css     ← CSS-переменные и темы
  layout.css        ← сетка, секции, контейнеры
  components.css    ← кнопки, карточки, формы, навигация
script.js
```

---

## Технологический стек

- **HTML5** — семантическая разметка
- **CSS** — нативные переменные, без фреймворков
- **JavaScript** — Vanilla, без npm и сборщиков
- **Деплой** — GitHub Pages через GitHub Actions

---

## Правила генерации

- Три CSS-файла в папке `styles/` (не один монолитный)
- SEO/OG — обязательно в каждом `index.html`
- Иконки — только Inline SVG
- Шрифты — только системные стеки, без CDN
- Состояние — через `StorageManager` с префиксом `gb_`
- Светлая тема по умолчанию (Sand + Coral)

---

## Локальный просмотр

```bash
python -m http.server 8080
# http://localhost:8080
```

> Открывать через `http://localhost`, не через `file://` — иначе `localStorage` не работает.

---

## Деплой

```bash
git add .
git commit -m "feat: new landing"
git push origin main
```

GitHub Actions автоматически публикует сайт на Pages.

---

## Скрипты

```powershell
# Инициализация структуры папок
powershell -File .claude/scripts/project-shortcut.ps1 -Action init

# Очистка временного контекста (dist/, build/)
powershell -File .claude/scripts/project-shortcut.ps1 -Action reset
```
