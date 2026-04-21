# SVG_ICON_GUIDE

Гайд для промптов к Claude, чтобы иконки генерировались кодом, а не картинками.

## Ключевая инструкция (короткая)

Используй inline SVG. Рисуй иконку через `path`/`circle`/`rect`, не подключай PNG/JPG/WebP и не тяни внешние icon CDN.

## Базовый шаблон промпта

```text
Сгенерируй [N] inline SVG-иконок в едином стиле.
Требования:
1) Только чистый SVG-код (без img и без внешних файлов).
2) Основа — <path>; допустимы circle/rect/line/polyline при необходимости.
3) Все иконки в viewBox="0 0 24 24".
4) stroke="currentColor", fill="none", stroke-width="1.8", stroke-linecap="round", stroke-linejoin="round".
5) Размер управляется CSS (width/height), цвет берётся от color родителя.
6) Код должен быть готов для вставки прямо в HTML.
7) Добавь <title> внутри каждой SVG для доступности.
8) Не добавляй base64, data URI и ссылки на внешние ассеты.
```

## Расширенный промпт для набора иконок

```text
Сделай набор из 8 иконок для лендинга SaaS:
- dashboard
- analytics
- shield
- lightning
- users
- message
- settings
- rocket

Формат:
- каждая иконка отдельным блоком <svg>...</svg>;
- единая визуальная толщина линий;
- минимальное количество path-точек (без визуального шума);
- совместимость с темой: currentColor + управление через CSS-переменные;
- без фильтров, без масок, без встроенных raster-изображений.
```

## Минимальный эталон кода

```html
<svg
  xmlns="http://www.w3.org/2000/svg"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="1.8"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
>
  <title>Rocket</title>
  <path d="M5 19l4-1 9-9a2.8 2.8 0 0 0-4-4l-9 9-1 4z" />
  <path d="M13 7h4" />
  <path d="M6 18l2-2" />
</svg>
```

## CSS для встраивания иконок

```css
.icon {
  width: 1.25rem;
  height: 1.25rem;
  flex: 0 0 auto;
  color: var(--text);
}

.icon.is-primary {
  color: var(--primary);
}
```

## Что запрещать в инструкциях

- Подключение иконок как `img src="...png"`.
- Вставка base64 в `src` или `background-image`.
- Подключение тяжёлых библиотек ради 2-3 иконок.
- Несогласованные размеры (`viewBox` 16/20/24 вперемешку без причины).

## Чек-лист проверки результата

- Все иконки скейлятся через CSS без потери качества.
- Цвет меняется от `color` родителя.
- В коде нет внешних ссылок.
- Разметка читаемая и компактная.
