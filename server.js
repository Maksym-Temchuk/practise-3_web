const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = 3000;

// Налаштування для обробки JSON та статичних файлів з папки public
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// Шлях до файлу бази даних (JSON)
const DATA_FILE = path.join(__dirname, 'data', 'managers.json');

// Читання даних
function readData() {
    try {
        if (!fs.existsSync(DATA_FILE)) return [];
        const data = fs.readFileSync(DATA_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Помилка читання даних:', error);
        return [];
    }
}

// Запис даних
function writeData(data) {
    try {
        const dir = path.dirname(DATA_FILE);
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
        return true;
    } catch (error) {
        console.error('Помилка запису даних:', error);
        return false;
    }
}

// API маршрут: Отримати всіх менеджерів
app.get('/api/managers', (req, res) => {
    const managers = readData();
    res.json(managers);
});

// API маршрут: Додати нового менеджера
app.post('/api/managers', (req, res) => {
    try {
        const newManager = {
            id: Date.now().toString(),
            enterprise: req.body.enterprise,
            fullName: req.body.fullName,
            certificate: req.body.certificate,
            contacts: req.body.contacts,
            registrationDate: new Date().toISOString()
        };

        const managers = readData();
        managers.push(newManager);

        if (writeData(managers)) {
            res.status(201).json({ success: true, message: 'Енергоменеджера успішно зареєстровано' });
        } else {
            throw new Error('Помилка запису бази даних');
        }
    } catch (error) {
        res.status(500).json({ success: false, message: 'Помилка сервера', error: error.message });
    }
});

// API маршрут: Видалити менеджера
app.delete('/api/managers/:id', (req, res) => {
    try {
        const managers = readData();
        const filtered = managers.filter(m => m.id !== req.params.id);
        
        if (writeData(filtered)) {
            res.json({ success: true, message: 'Запис видалено' });
        } else {
            throw new Error('Помилка запису бази даних');
        }
    } catch (error) {
        res.status(500).json({ success: false, message: 'Помилка видалення' });
    }
});

// Запуск сервера
app.listen(PORT, () => {
    console.log(`Сервер запущено! Відкрийте в браузері: http://localhost:${PORT}`);
});