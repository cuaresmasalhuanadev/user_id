const express = require('express');
const router = express.Router();
const User = require('../models/User');
const CreditHistory = require('../models/CreditHistory');
const { protect, adminOnly } = require('../middleware/auth');

// Credit packages catalog
const CREDIT_PACKAGES = [
    { id: 'pkg_50', label: '50 Créditos', credits: 50, price: 5, currency: 'S/' },
    { id: 'pkg_100', label: '100 Créditos', credits: 100, price: 10, currency: 'S/' },
    { id: 'pkg_200', label: '200 Créditos', credits: 200, price: 20, currency: 'S/' },
    { id: 'pkg_unlimited', label: 'Ilimitado', credits: 999999, price: 30, currency: 'S/', unlimited: true },
];

// GET /api/users/packages - public list of available packages
router.get('/packages', async (req, res) => {
    res.json(CREDIT_PACKAGES);
});

// GET /api/users - get all users (admin only)
router.get('/', protect, adminOnly, async (req, res) => {
    try {
        const users = await User.find().select('-password').sort({ createdAt: -1 });
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: 'Error al obtener usuarios', error: error.message });
    }
});

// GET /api/users/:id/history - get credit history of a user (admin only)
router.get('/:id/history', protect, adminOnly, async (req, res) => {
    try {
        const history = await CreditHistory.find({ userId: req.params.id })
            .populate('assignedBy', 'name email')
            .sort({ createdAt: -1 })
            .limit(50);
        res.json(history);
    } catch (error) {
        res.status(500).json({ message: 'Error al obtener historial', error: error.message });
    }
});

// PATCH /api/users/:id/toggle - toggle active status (admin only)
router.patch('/:id/toggle', protect, adminOnly, async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-password');
        if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });
        if (user.role === 'admin') return res.status(400).json({ message: 'No se puede desactivar al administrador principal' });
        user.active = !user.active;
        await user.save();
        res.json({ message: `Usuario ${user.active ? 'activado' : 'desactivado'} correctamente`, user });
    } catch (error) {
        res.status(500).json({ message: 'Error al actualizar usuario', error: error.message });
    }
});

// PATCH /api/users/:id/package - assign a credit package (admin only) — requires operationCode
router.patch('/:id/package', protect, adminOnly, async (req, res) => {
    try {
        const { packageId, operationCode } = req.body;

        // Validate package
        const pkg = CREDIT_PACKAGES.find(p => p.id === packageId);
        if (!pkg) return res.status(400).json({ message: 'Paquete de créditos inválido' });

        // Validate operation code (6-10 digits)
        if (!operationCode || !/^\d{6,10}$/.test(operationCode)) {
            return res.status(400).json({ message: 'Código de operación inválido. Debe ser de 6 a 10 dígitos numéricos.' });
        }

        const user = await User.findByIdAndUpdate(
            req.params.id,
            { credits: pkg.credits },
            { new: true, select: '-password' }
        );
        if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });

        // Save credit history
        await CreditHistory.create({
            userId: user._id,
            packageId: pkg.id,
            packageLabel: pkg.label,
            credits: pkg.credits,
            price: pkg.price,
            currency: pkg.currency,
            operationCode,
            assignedBy: req.user._id,
        });

        res.json({
            message: `Paquete "${pkg.label}" asignado correctamente (${pkg.currency}${pkg.price}) — Operación: ${operationCode}`,
            user,
            package: pkg,
        });
    } catch (error) {
        res.status(500).json({ message: 'Error al asignar paquete', error: error.message });
    }
});

module.exports = router;
