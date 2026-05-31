const form = document.getElementById('managerForm');
const managersList = document.getElementById('managersList');
const messageAlert = document.getElementById('messageAlert');

// Завантажуємо дані при старті
document.addEventListener('DOMContentLoaded', loadManagers);

// Обробка відправки форми
form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Збираємо дані з форми у об'єкт
    const formData = new FormData(form);
    const data = Object.fromEntries(formData);

    try {
        const response = await fetch('/api/managers', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        const result = await response.json();
        
        if (result.success) {
            showAlert('success', result.message);
            form.reset();
            loadManagers(); // Оновлюємо список
        } else {
            showAlert('danger', result.message);
        }
    } catch (error) {
        showAlert('danger', 'Помилка з\'єднання з сервером');
    }
});

// Завантаження списку
async function loadManagers() {
    try {
        const response = await fetch('/api/managers');
        const managers = await response.json();
        displayManagers(managers);
    } catch (error) {
        managersList.innerHTML = '<div class="alert alert-danger">Помилка завантаження даних</div>';
    }
}

// Відмальовування карток
function displayManagers(managers) {
    if (managers.length === 0) {
        managersList.innerHTML = '<div class="text-center text-muted mt-4">Немає зареєстрованих спеціалістів</div>';
        return;
    }

    managersList.innerHTML = managers.map(m => `
        <div class="col-12">
            <div class="card manager-card p-3">
                <div class="d-flex justify-content-between align-items-start mb-2">
                    <h5 class="text-primary mb-0">${m.fullName}</h5>
                    <button class="btn btn-sm btn-outline-danger" onclick="deleteManager('${m.id}')">Видалити</button>
                </div>
                <div class="row">
                    <div class="col-sm-6">
                        <p class="label-title">Підприємство</p>
                        <p class="data-value">${m.enterprise}</p>
                    </div>
                    <div class="col-sm-6">
                        <p class="label-title">Сертифікат</p>
                        <p class="data-value">${m.certificate}</p>
                    </div>
                    <div class="col-sm-6">
                        <p class="label-title">Контакти</p>
                        <p class="data-value mb-0">${m.contacts}</p>
                    </div>
                    <div class="col-sm-6">
                        <p class="label-title">Дата реєстрації</p>
                        <p class="data-value mb-0">${new Date(m.registrationDate).toLocaleDateString('uk-UA')}</p>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

// Видалення
async function deleteManager(id) {
    if (!confirm('Видалити цей запис?')) return;
    try {
        const response = await fetch(`/api/managers/${id}`, { method: 'DELETE' });
        const result = await response.json();
        if (result.success) loadManagers();
    } catch (error) {
        showAlert('danger', 'Помилка видалення');
    }
}

// Відображення сповіщень
function showAlert(type, text) {
    messageAlert.className = `alert alert-${type} mt-3`;
    messageAlert.textContent = text;
    messageAlert.style.display = 'block';
    setTimeout(() => { messageAlert.style.display = 'none'; }, 4000);
}