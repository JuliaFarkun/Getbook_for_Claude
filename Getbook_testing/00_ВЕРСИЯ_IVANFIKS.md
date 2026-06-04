# Версия гетбука: ветка `ivanfiks`

**Репозиторий:** `C:\Users\Лиза\Getbook_for_Claude`  
**Ветка Git:** `ivanfiks` (на GitHub: `origin/ivanfiks`)

Тесты **T-01–T-03** в папке `runs\` — по **старой** схеме (корневые `CLAUDE.md` + `guidelines/`, часто один HTML или `styles.css` в корне).

С **T-01 (повтор)** или с **T-04** — тестируем только **`ivanfiks`**. Результаты кладём в `runs\ivanfiks\T-XX\`.

---

## Чем `ivanfiks` отличается от `main` / `getbook-v2`

| | Старая версия | **ivanfiks** |
|---|----------------|--------------|
| Инструкции | `CLAUDE.md` в корне | `.claude/CLAUDE.md` → **Project Instructions** |
| Правила | `guidelines/` | `.claude/rules/` → **Project Knowledge** |
| Доп. скилл | — | `.claude/SKILL_WORKFLOW.md` |
| Настройка | README | `WORKFLOW_SETUP.md` |
| План | одно предложение, сразу код | блок **## План** → ждёт **«ок»** → код |
| Уточнения | редко | **Шаг 0:** вопросы одним блоком (только то, чего нет в rules) |
| CSS | `styles.css` в корне | **`styles/variables.css`**, **`layout.css`**, **`components.css`** |
| JS | `script.js` | `script.js` (без изменений) |
| Тема default | light / sand-coral-light | **sand-coral-light** |
| SEO | желательно | **MUST** (`rules/SKILL_SEO.md`) |

---

## Настройка Claude Project (обязательно заново)

1. **Project Instructions** — вставить целиком файл:  
   `Getbook_for_Claude\.claude\CLAUDE.md`

2. **Project Knowledge** — загрузить:
   - `.claude\SKILL_WORKFLOW.md`
   - все файлы из `.claude\rules\`:
     - `CORE_STYLE.md`
     - `MICRO_PATTERNS.md`
     - `SVG_ICON_GUIDE.md`
     - `SKILL_FORMS_LOGIC.md`
     - `SKILL_STORAGE_LOGIC.md`
     - `SKILL_SEO.md`

3. Подробно: `WORKFLOW_SETUP.md` в корне репозитория (на ветке `ivanfiks`).

4. **Custom instructions** (дополнительно):

```
Следуй .claude/CLAUDE.md и rules/. Шаг 0 — уточни только недостающее одним блоком. Шаг 1 — план ## План, жди «ок». Шаг 2 — файлы: index.html, styles/variables.css, layout.css, components.css, script.js. Без npm и CDN шрифтов.
```

---

## Цикл теста на `ivanfiks`

| Шаг | Действие |
|-----|----------|
| 1 | Новый чат |
| 2 | Промпт из `01_ТАБЛИЦА_ТЕСТОВ.md` |
| 3 | Если Claude задала вопросы — ответить коротко одним сообщением |
| 4 | Дождаться **## План** → ответить **`ок`** (или правки) |
| 5 | Получить файлы → сохранить в `runs\ivanfiks\T-XX\` |
| 6 | Проверка: `http://localhost:8080` (не `file://`) |
| 7 | Чеклист `02_…` → отчёт `03_…` (секция **ivanfiks**) |

---

## Структура папки результата одного теста

```
runs\ivanfiks\T-04\
  index.html
  script.js
  styles\
    variables.css
    layout.css
    components.css
```
