# SKILL: Persistent Storage Logic

**Описание:** Единый стандарт работы с `localStorage` для сохранения состояния интерфейса и данных пользователя без использования серверной базы данных.

## ⚠️ Базовые правила (Core Rules)
1. **Только LocalStorage:** Никаких Cookies или SessionStorage.
2. **Единый префикс:** Все ключи в хранилище ДОЛЖНЫ начинаться с `gb_` (например, `gb_theme`).
3. **Безопасность:** Чтение данных всегда оборачивается в `try/catch`.
4. **Инкапсуляция:** Всегда используй глобальный объект `StorageManager`. Не вызывай `localStorage` напрямую в коде.

---

## 🛠 Реализация и Сценарии (Code & Patterns)

```javascript
const StorageManager = {
    // 1. БАЗОВЫЕ МЕТОДЫ
    save: function(key, value) {
        try {
            localStorage.setItem(`gb_${key}`, JSON.stringify(value));
            return true;
        } catch (e) {
            console.error('Storage Save Error:', e);
            return false;
        }
    },

    get: function(key, defaultValue = null) {
        try {
            const item = localStorage.getItem(`gb_${key}`);
            return item ? JSON.parse(item) : defaultValue;
        } catch (e) {
            console.error('Storage Get Error:', e);
            return defaultValue;
        }
    },

    remove: function(key) {
        localStorage.removeItem(`gb_${key}`);
    },

    clearProjectData: function() {
        Object.keys(localStorage).forEach(key => {
            if (key.startsWith('gb_')) {
                localStorage.removeItem(key);
            }
        });
    },

    // 2. СЦЕНАРИЙ: ТЕМА ОФОРМЛЕНИЯ
    // DEFAULT_THEME — светлый ключ активной схемы из CORE_STYLE.md
    // (light | sand-coral-light | neutral-mint-light). Не 'dark', если ТЗ не просит тёмную по умолчанию.
    applyTheme: function(defaultTheme) {
        const fallback = defaultTheme || 'sand-coral-light';
        const savedTheme = this.get('theme', fallback);
        document.documentElement.setAttribute('data-theme', savedTheme);
    },

    // 3. СЦЕНАРИЙ: АВТОСОХРАНЕНИЕ ФОРМЫ
    initAutoSave: function(elementId, storageKey) {
        const el = document.getElementById(elementId);
        if (!el) return;
        el.value = this.get(storageKey, '');
        el.addEventListener('input', (e) => {
            this.save(storageKey, e.target.value);
        });
    },

    // 4. СЦЕНАРИЙ: ПРОВЕРКА АВТОРИЗАЦИИ (MOCK)
    checkAuth: function() {
        const user = this.get('auth_user');
        if (!user) {
            console.warn('Access Denied');
            window.location.href = 'login.html';
        }
        return user;
    }
};
```