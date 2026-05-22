# CORE_STYLE

Ниже — базовые цветовые схемы для проектов на чистом HTML/CSS/JS.  
Принцип: Claude копирует одну тему целиком и подключает через `data-theme` на `html`.

## Как подключать

1. Вставь базовый блок переменных в `styles.css`.
2. **По умолчанию — светлая тема** выбранной схемы (см. таблицу ниже). На `<html>` сразу: `data-theme="<светлый-ключ>"`.
3. Тёмную версию подключай только если пользователь просит тёмную/ночную тему **или** тёмная указана в плане.
4. В `StorageManager.applyTheme()` используй тот же светлый ключ как `defaultValue` в `get('theme', '…')`.

| Схема | Светлая (default) | Тёмная |
|-------|-------------------|--------|
| Базовая | `light` | `dark` |
| Neutral + Mint | `neutral-mint-light` | `neutral-mint-dark` |
| Sand + Coral | `sand-coral-light` | `sand-coral-dark` |

```css
:root,
html[data-theme="light"] {
  --font-main: system-ui, -apple-system, sans-serif;
  --bg: #f8fafc;
  --surface: #ffffff;
  --surface-muted: #eef2ff;
  --text: #0f172a;
  --text-muted: #475569;
  --primary: #4f46e5;
  --primary-contrast: #ffffff;
  --border: #dbe3f0;
  --success: #0f9d58;
  --warning: #f59e0b;
  --danger: #ef4444;
  --shadow: 0 12px 24px rgba(15, 23, 42, 0.08);
}

html[data-theme="dark"] {
  --bg: #0b1220;
  --surface: #111a2e;
  --surface-muted: #1a2440;
  --text: #e6edf7;
  --text-muted: #9db0d0;
  --primary: #8b9cff;
  --primary-contrast: #0b1220;
  --border: #253355;
  --success: #34d399;
  --warning: #fbbf24;
  --danger: #f87171;
  --shadow: 0 14px 28px rgba(2, 6, 23, 0.45);
}
```

## Схема 2: Neutral + Mint

```css
html[data-theme="neutral-mint-light"] {
  --bg: #f6f7f8;
  --surface: #ffffff;
  --surface-muted: #ecfdf8;
  --text: #1f2937;
  --text-muted: #6b7280;
  --primary: #0ea5a4;
  --primary-contrast: #ffffff;
  --border: #d1d5db;
  --success: #16a34a;
  --warning: #f59e0b;
  --danger: #dc2626;
  --shadow: 0 10px 20px rgba(31, 41, 55, 0.07);
}

html[data-theme="neutral-mint-dark"] {
  --bg: #0f1419;
  --surface: #151d25;
  --surface-muted: #1b2731;
  --text: #e5e7eb;
  --text-muted: #9ca3af;
  --primary: #2dd4bf;
  --primary-contrast: #062f31;
  --border: #2b3644;
  --success: #4ade80;
  --warning: #fbbf24;
  --danger: #fb7185;
  --shadow: 0 12px 24px rgba(3, 7, 18, 0.45);
}
```

## Схема 3: Sand + Coral

```css
html[data-theme="sand-coral-light"] {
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

html[data-theme="sand-coral-dark"] {
  --bg: #1f1714;
  --surface: #2a1f1b;
  --surface-muted: #332722;
  --text: #fdeee5;
  --text-muted: #d8b8a4;
  --primary: #ff8c77;
  --primary-contrast: #2a1f1b;
  --border: #4b3931;
  --success: #4ade80;
  --warning: #f59e0b;
  --danger: #fb7185;
  --shadow: 0 14px 28px rgba(0, 0, 0, 0.45);
}
```

## Базовые правила для Claude

- Предпочтительная схема для новых лендингов без уточнения: **Sand + Coral**, default `sand-coral-light`.
- Всегда используй только эти переменные в компонентах, без хардкода цветов.
- При смене темы через JS обязательно сохраняй состояние через `StorageManager` (`gb_theme`).
- Шрифты: `system-ui` / `Georgia` — **без** Google Fonts и других CDN.
- Кнопки: фон `--primary`, текст `--primary-contrast`.
- Карточки/блоки: фон `--surface`, граница `--border`, тень `--shadow`.
- Вторичный текст: `--text-muted`.
- Состояния: `--success`, `--warning`, `--danger`.
