# Инструкция по настройке воркфлоу

Это руководство объясняет, как подключить гетбук к Claude и начать генерировать сайты по ТЗ.

---

## Требования

- Аккаунт [Claude.ai](https://claude.ai) с доступом к Projects (Pro или Team)
- Git и GitHub аккаунт (для деплоя на GitHub Pages)

---

## Шаг 1 — Создать проект в Claude

1. Открыть [claude.ai](https://claude.ai) → **Projects** → **New Project**.
2. Дать проекту название, например: `Getbook Web`.
3. В разделе **Project Instructions** вставить содержимое файла `.claude/CLAUDE.md`.

> Это главный файл инструкций — Claude будет следовать ему при каждом запросе внутри проекта.

---

## Шаг 2 — Загрузить базу знаний (rules)

В разделе **Project Knowledge** загрузить все файлы из папки `.claude/rules/`:

| Файл | Назначение |
|------|------------|
| `CORE_STYLE.md` | Цветовые схемы и CSS-переменные |
| `MICRO_PATTERNS.md` | Готовые блоки интерфейса |
| `SVG_ICON_GUIDE.md` | Правила генерации иконок |
| `SKILL_FORMS_LOGIC.md` | Обработка форм |
| `SKILL_STORAGE_LOGIC.md` | Работа с localStorage |
| `SKILL_SEO.md` | SEO и Open Graph |

Также загрузить `.claude/SKILL_WORKFLOW.md` — скилл быстрого построения воркфлоу.

---

## Шаг 3 — Настроить репозиторий

```bash
# Клонировать этот репозиторий или создать новый
git clone https://github.com/your-username/your-repo.git
cd your-repo

# Убедиться, что .gitignore на месте
cat .gitignore
```

`.gitignore` уже включает `.idea/`, `.DS_Store`, `node_modules/`, `dist/` и другие стандартные исключения.

---

## Шаг 4 — Настроить GitHub Pages

1. Открыть репозиторий на GitHub → **Settings** → **Pages**.
2. Source: **GitHub Actions**.
3. Убедиться, что файл `.github/workflows/deploy.yml` присутствует в репозитории.

Workflow автоматически публикует `dist/` (если папка есть) или корень репозитория.

---

## Шаг 5 — Начать работу

Написать ТЗ в чат проекта Claude. Пример минимального ТЗ:

```
Сделай лендинг для студии дизайна «Форма».
Секции: hero, портфолио (6 карточек), форма заявки, футер.
Тема: тёмная.
```

Claude выполнит воркфлоу автоматически:
1. Уточнит только то, чего не хватает
2. Выведет план и подождёт подтверждения
3. Сгенерирует все файлы в правильной структуре

---

## Структура генерируемого проекта

```
index.html
styles/
  variables.css
  layout.css
  components.css
script.js
```

---

## Локальный просмотр

```bash
# Python 3
python -m http.server 8080

# Открыть в браузере
# http://localhost:8080
```

> Важно: открывать через `http://localhost`, не через `file://` — иначе `localStorage` может не работать.

---

## Деплой

```bash
git add .
git commit -m "feat: new landing"
git push origin main
```

После пуша GitHub Actions автоматически опубликует сайт на Pages.

---

## Структура папки `.claude/`

```
.claude/
  CLAUDE.md           ← главные инструкции для Claude (вставить в Project Instructions)
  SKILL_WORKFLOW.md   ← скилл быстрого воркфлоу
  settings.json       ← разрешённые и запрещённые команды
  rules/
    CORE_STYLE.md
    MICRO_PATTERNS.md
    SVG_ICON_GUIDE.md
    SKILL_FORMS_LOGIC.md
    SKILL_STORAGE_LOGIC.md
    SKILL_SEO.md
  scripts/
    project-shortcut.ps1
```
