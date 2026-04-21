// Функция-шаблон для обработки любой формы
function initFormHandler(formId, callback) {
    const form = document.getElementById(formId);
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // 1. Собираем данные
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());
        
        // 2. Имитируем загрузку (анимация кнопки)
        const btn = form.querySelector('button[type="submit"]');
        const originalText = btn.innerText;
        btn.innerText = 'Отправка...';
        btn.disabled = true;

        // 3. Искусственная пауза (эффект работы сервера)
        await new Promise(resolve => setTimeout(resolve, 1000));

        // 4. Выполняем действие (например, сохранение в LocalStorage)
        console.log('Данные получены:', data);
        if (callback) callback(data);

        // 5. Уведомление об успехе
        alert('Форма успешно отправлена!'); 
        // В будущем заменим на красивое модальное окно
        
        btn.innerText = originalText;
        btn.disabled = false;
        form.reset();
    });
}