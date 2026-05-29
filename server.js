// server.js
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();

// 1. Global Middlewares (MUST be at the top)
app.use(cors());
app.use(express.json()); 

// 2. Database Connection Pool
const db = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    database: process.env.DB_NAME || 'rulindo',
    waitForConnections: true,
    connectionLimit: 10
}).promise();

// Test DB Connection immediately
db.getConnection()
    .then(c => { console.log('✅ Connected to Rulindo MySQL Database'); c.release(); })
    .catch(err => console.error('❌ Database Connection Error:', err.message));

// ========================================================
// 🛣️ EXPLICIT API ROUTES (Matches your frontend exactly)
// ========================================================

// 1. Register Route -> POST http://localhost:5000/api/auth/register
app.post('/api/auth/register', async (req, res) => {
    const { username, password, role } = req.body;
    try {
        const [existing] = await db.query('SELECT * FROM users WHERE username = ?', [username]);
        if (existing.length > 0) return res.status(400).json({ message: 'Username already exists' });

        const hashedPassword = await bcrypt.hash(password, 10);
        await db.query('INSERT INTO users (username, password, role) VALUES (?, ?, ?)', 
            [username, hashedPassword, role || 'viewer']);
        
        res.status(201).json({ message: 'User registered successfully!' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 2. Login Route -> POST http://localhost:5000/api/auth/login
app.post('/api/auth/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        const [users] = await db.query('SELECT * FROM users WHERE username = ?', [username]);
        if (users.length === 0) return res.status(400).json({ message: 'User not found' });

        const user = users[0];
        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) return res.status(400).json({ message: 'Invalid password' });

        const token = jwt.sign(
            { id: user.id, username: user.username, role: user.role }, 
            process.env.JWT_SECRET || 'rulindo_secret_key', 
            { expiresIn: '1h' }
        );
        res.json({ token, role: user.role, username: user.username });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 3. Fetch Sectors Route -> GET http://localhost:5000/api/sectors
app.get('/api/sectors', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM sectors');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 4. Create Sector Route -> POST http://localhost:5000/api/sectors
app.post('/api/sectors', async (req, res) => {
    const { name, population, image_url, description } = req.body;
    try {
        await db.query('INSERT INTO sectors (name, population, image_url, description) VALUES (?, ?, ?, ?)', 
        [name, population, image_url, description]);
        res.status(201).json({ message: 'Sector added successfully!' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 5. Delete Sector Route -> DELETE http://localhost:5000/api/sectors/:id
app.delete('/api/sectors/:id', async (req, res) => {
    try {
        await db.query('DELETE FROM sectors WHERE id = ?', [req.params.id]);
        res.json({ message: 'Sector deleted successfully!' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});
// Update only this route inside your server.js file
app.post('/api/sectors', async (req, res) => {
    const { name, population, area_sqkm, image_url, description } = req.body;
    try {
        await db.query(
            'INSERT INTO sectors (name, population, area_sqkm, image_url, description) VALUES (?, ?, ?, ?, ?)', 
            [name, population, area_sqkm, image_url, description]
        );
        res.status(201).json({ message: 'Sector registered successfully!' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Hindura iyi route gusa muri server.js yawe
app.post('/api/sectors', async (req, res) => {
    const { name, population, area_sqkm, leader_name, leader_image_url, image_url, description } = req.body;
    try {
        await db.query(
            'INSERT INTO sectors (name, population, area_sqkm, leader_name, leader_image_url, image_url, description) VALUES (?, ?, ?, ?, ?, ?, ?)', 
            [name, population, area_sqkm, leader_name, leader_image_url, image_url, description]
        );
        res.status(201).json({ message: 'Sector registered successfully!' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});
// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running smoothly on port ${PORT}`));