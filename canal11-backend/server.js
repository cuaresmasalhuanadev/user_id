require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDB = require('./db');
const User = require('./models/User');

const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors({
    origin: process.env.FRONTEND_URL || '*',
    credentials: true,
}));
app.use(express.json());

// API Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/content', require('./routes/content'));
app.use('/api/users', require('./routes/users'));

// Health check
app.get('/health', (req, res) => {
    res.json({ message: '📺 Canal 11 TV API - BETA v1.0', status: 'running' });
});

// Serve Angular static files in production
const frontendPath = path.join(__dirname, 'public');
app.use(express.static(frontendPath));

// SPA fallback - all non-API routes serve index.html
app.get('*', (req, res) => {
    if (req.path.startsWith('/api/')) {
        return res.status(404).json({ message: 'API route not found' });
    }
    res.sendFile(path.join(frontendPath, 'index.html'));
});

// Seed admin user on startup
const seedAdmin = async () => {
    try {
        const adminExists = await User.findOne({ role: 'admin' });
        if (!adminExists) {
            await User.create({
                name: 'Administrador Canal 11',
                email: 'admin@canal11tv.com',
                phone: '999000001',
                countryCode: '+51',
                password: 'C@n4l11#Tv2026!',
                role: 'admin',
                active: true,
                credits: 9999,
            });
            console.log('✅ Admin principal creado: admin@canal11tv.com');
        } else {
            console.log('ℹ️  Admin ya existe en la base de datos.');
        }
    } catch (error) {
        console.error('❌ Error al crear admin:', error.message);
    }
};

const PORT = process.env.PORT || 3000;
app.listen(PORT, async () => {
    console.log(`🚀 Canal 11 TV corriendo en http://localhost:${PORT}`);
    await seedAdmin();
});
