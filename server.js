const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static('.'));

// Инициализация базы данных
const db = new sqlite3.Database('wedding.db');

// Создание таблицы гостей
db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS guests (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        partner_name TEXT,
        is_coming BOOLEAN NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);
});

// Добавление гостя
app.post('/add-guest', (req, res) => {
    const { name, partnerName, isComing } = req.body;
    
    db.run(
        'INSERT INTO guests (name, partner_name, is_coming) VALUES (?, ?, ?)',
        [name, partnerName || null, isComing],
        function(err) {
            if (err) {
                return res.status(500).json({ error: err.message });
            }
            res.json({ message: 'Гость добавлен', id: this.lastID });
        }
    );
});

// Получение списка гостей
app.get('/list-guests', (req, res) => {
    db.all('SELECT * FROM guests ORDER BY created_at DESC', [], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(rows);
    });
});

// Получение количества подтвердивших
app.get('/guest-count', (req, res) => {
    db.get('SELECT COUNT(*) as count FROM guests WHERE is_coming = 1', (err, row) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(row);
    });
});

app.listen(PORT, () => {
    console.log(`Сервер запущен на порту ${PORT}`);
});