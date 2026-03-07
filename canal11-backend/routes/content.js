const express = require('express');
const router = express.Router();
const Content = require('../models/Content');
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');

// GET /api/content - get all content (logged-in users only)
router.get('/', protect, async (req, res) => {
    try {
        const contents = await Content.find().sort({ createdAt: -1 });
        res.json(contents);
    } catch (error) {
        res.status(500).json({ message: 'Error al obtener contenido', error: error.message });
    }
});

// POST /api/content/play/:id - consume 1 credit to play content (logged-in users)
router.post('/play/:id', protect, async (req, res) => {
    try {
        const content = await Content.findById(req.params.id);
        if (!content) {
            return res.status(404).json({ message: 'Contenido no encontrado' });
        }

        const user = await User.findById(req.user._id);

        if (user.role === 'admin') {
            // Admins don't spend credits
            return res.json({ message: 'Reproduciendo (admin sin costo)', url: content.url, urlType: content.urlType, credits: user.credits });
        }

        if (user.credits < content.creditCost) {
            return res.status(402).json({ message: 'Créditos insuficientes. Contacta al administrador.' });
        }

        user.credits -= content.creditCost;
        await user.save();

        res.json({
            message: 'Reproduciendo contenido',
            url: content.url,
            urlType: content.urlType,
            credits: user.credits,
        });
    } catch (error) {
        res.status(500).json({ message: 'Error al reproducir contenido', error: error.message });
    }
});

// POST /api/content - create content (admin only)
router.post('/', protect, adminOnly, async (req, res) => {
    try {
        const { name, description, year, audio, tipo, urlType, url } = req.body;

        if (!name || !description || !year || !audio || !tipo || !urlType || !url) {
            return res.status(400).json({ message: 'Todos los campos son requeridos' });
        }

        const content = await Content.create({ name, description, year, audio, tipo, urlType, url });
        res.status(201).json({ message: 'Contenido agregado', content });
    } catch (error) {
        res.status(500).json({ message: 'Error al crear contenido', error: error.message });
    }
});

// DELETE /api/content/:id - delete content (admin only)
router.delete('/:id', protect, adminOnly, async (req, res) => {
    try {
        const content = await Content.findByIdAndDelete(req.params.id);
        if (!content) {
            return res.status(404).json({ message: 'Contenido no encontrado' });
        }
        res.json({ message: 'Contenido eliminado' });
    } catch (error) {
        res.status(500).json({ message: 'Error al eliminar contenido', error: error.message });
    }
});

module.exports = router;
