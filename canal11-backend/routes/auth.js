const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (id) =>
    jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

// POST /api/auth/register
router.post('/register', async (req, res) => {
    try {
        const { name, email, phone, countryCode, password } = req.body;

        if (!name || !email || !phone || !countryCode || !password) {
            return res.status(400).json({ message: 'Todos los campos son requeridos' });
        }

        // Check unique email
        const emailExists = await User.findOne({ email: email.toLowerCase() });
        if (emailExists) {
            return res.status(400).json({ message: 'El correo ya está registrado' });
        }

        // Check unique phone
        const phoneExists = await User.findOne({ phone, countryCode });
        if (phoneExists) {
            return res.status(400).json({ message: 'El número de teléfono ya está registrado' });
        }

        // Basic email validation
        const emailRegex = /^\S+@\S+\.\S+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ message: 'Formato de correo inválido' });
        }

        // Phone: only digits allowed, min 6 digits
        const phoneRegex = /^\d{6,15}$/;
        if (!phoneRegex.test(phone)) {
            return res.status(400).json({ message: 'El teléfono debe tener entre 6 y 15 dígitos' });
        }

        if (password.length < 6) {
            return res.status(400).json({ message: 'La contraseña debe tener al menos 6 caracteres' });
        }

        const user = await User.create({
            name,
            email: email.toLowerCase(),
            phone,
            countryCode,
            password,
            credits: 10,
        });

        res.status(201).json({
            message: 'Registro exitoso',
            token: generateToken(user._id),
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                countryCode: user.countryCode,
                role: user.role,
                credits: user.credits,
                active: user.active,
            },
        });
    } catch (error) {
        if (error.code === 11000) {
            const field = Object.keys(error.keyPattern)[0];
            const msg = field === 'email' ? 'El correo ya está registrado' : 'El teléfono ya está registrado';
            return res.status(400).json({ message: msg });
        }
        res.status(500).json({ message: 'Error interno del servidor', error: error.message });
    }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Correo y contraseña son requeridos' });
        }

        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user) {
            return res.status(401).json({ message: 'Credenciales incorrectas' });
        }

        if (!user.active) {
            return res.status(403).json({ message: 'Tu cuenta está desactivada. Contacta al administrador.' });
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Credenciales incorrectas' });
        }

        res.json({
            message: 'Login exitoso',
            token: generateToken(user._id),
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                countryCode: user.countryCode,
                role: user.role,
                credits: user.credits,
                active: user.active,
            },
        });
    } catch (error) {
        res.status(500).json({ message: 'Error interno del servidor', error: error.message });
    }
});

// GET /api/auth/me - get current user profile
router.get('/me', require('../middleware/auth').protect, async (req, res) => {
    const user = await User.findById(req.user._id).select('-password');
    res.json(user);
});

module.exports = router;
