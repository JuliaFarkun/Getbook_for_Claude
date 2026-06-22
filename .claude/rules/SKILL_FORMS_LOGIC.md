# SKILL: Обработка форм

**Описание:** Имитация отправки на сервер без перезагрузки страницы. Успех и ошибки — в UI, не через `alert()`.

## MUST

1. Обработчик на `<form>` + `submit` + `e.preventDefault()`.
2. Кнопка `type="submit"`: на время отправки `disabled` и текст «Отправка...» / «Отправляем...».
3. Пауза ~1000 ms (`await new Promise(...)`).
4. Сохранение данных через `StorageManager` (ключи с префиксом `gb_`).
5. Успех: показать блок в разметке (например `#formSuccess`), скрыть форму или сбросить поля — **без `alert()`**.
6. Ошибки валидации: текст под полем или общий `.form-error` — **без `alert()`**, кроме крайнего fallback.
7. Блоки `#formSuccess` / `#formError` **скрыты при загрузке** и не видны из‑за CSS (см. раздел CSS ниже).

## Разметка (фрагмент)

```html
<form id="contactForm" novalidate>
  <!-- поля -->
  <p class="form-error" id="formError" hidden></p>
  <button type="submit">Отправить</button>
</form>
<div id="formSuccess" class="form-success" hidden>
  <p>Спасибо! Мы получили вашу заявку.</p>
</div>
```

## CSS (MUST в `styles/components.css`)

**Проблема:** правило вида `.form-success { display: flex; }` **отменяет** HTML-атрибут `hidden` — плашка «уже отправлено» видна до submit.

**Запрещено:** стилизовать `.form-success` / `.form-error` только через `display: flex` или `display: block` без учёта `[hidden]`.

**Обязательный паттерн** — показывать flex/grid только когда элемент не скрыт:

```css
.form-error[hidden],
.form-success[hidden] {
  display: none !important;
}

.form-error:not([hidden]) {
  display: block;
}

.form-success:not([hidden]) {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 0.75rem;
  /* остальные декоративные стили */
}
```

Переключение в JS: `element.hidden = true/false` (как в шаблоне ниже). Не используйте только `classList.add('visible')` без снятия `hidden`, если нет парного CSS.

## Шаблон `initFormHandler`

```javascript
function initFormHandler(formId, onSuccess) {
  const form = document.getElementById(formId);
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());

    const btn = form.querySelector('button[type="submit"]');
    const errorEl = document.getElementById('formError');
    const successEl = document.getElementById('formSuccess');
    const originalText = btn.innerText;

    if (errorEl) {
      errorEl.hidden = true;
      errorEl.textContent = '';
    }

    btn.innerText = 'Отправка...';
    btn.disabled = true;

    await new Promise((resolve) => setTimeout(resolve, 1000));

    if (onSuccess) onSuccess(data);

    form.hidden = true;
    if (successEl) successEl.hidden = false;

    btn.innerText = originalText;
    btn.disabled = false;
    form.reset();
  });
}
```

## Модальное окно заказа

- Допустимо: overlay + `role="dialog"` или нативный `<dialog>`.
- Та же логика submit / loading / success внутри модалки.
