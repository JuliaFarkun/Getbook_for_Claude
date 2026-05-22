# SKILL: SEO и Open Graph

**Описание:** Минимальный набор метаданных для каждой страницы. Обязателен даже при коротком ТЗ («сделай сайт», «лендинг»).

## MUST в `<head>` каждого `index.html`

1. Уникальный `<title>` (не «Document», не «Untitled»).
2. `<meta name="description" content="…">` — 1–2 предложения по сути страницы, до ~160 символов.
3. Open Graph:
   - `og:title` — как title или чуть короче
   - `og:description` — как description
   - `og:type` — обычно `website`
   - `og:locale` — `ru_RU` для русскоязычных сайтов

## Шаблон (подставить свои значения)

```html
<meta name="description" content="Краткое описание страницы для поиска и соцсетей." />
<meta property="og:title" content="Название — слоган" />
<meta property="og:description" content="То же или короче, чем description." />
<meta property="og:type" content="website" />
<meta property="og:locale" content="ru_RU" />
```

## Правила

- Тексты description и og:description должны соответствовать реальному контенту страницы (не lorem).
- `og:image` добавляй только если пользователь дал изображение или путь; не выдумывай URL.
- Язык страницы: `<html lang="ru">` (или другой по ТЗ).
