const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'El nombre es requerido'],
            trim: true,
        },
        email: {
            type: String,
            required: [true, 'El correo es requerido'],
            unique: true,
            lowercase: true,
            trim: true,
            match: [/^\S+@\S+\.\S+$/, 'Correo inválido'],
        },
        phone: {
            type: String,
            required: [true, 'El teléfono es requerido'],
            unique: true,
            trim: true,
        },
        countryCode: {
            type: String,
            required: [true, 'El código de país es requerido'],
            default: '+51',
        },
        password: {
            type: String,
            required: [true, 'La contraseña es requerida'],
            minlength: [6, 'La contraseña debe tener al menos 6 caracteres'],
        },
        role: {
            type: String,
            enum: ['admin', 'user'],
            default: 'user',
        },
        active: {
            type: Boolean,
            default: true,
        },
        credits: {
            type: Number,
            default: 10,
        },
    },
    { timestamps: true }
);

// Hash password before save
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next();
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

// Compare password
userSchema.methods.comparePassword = async function (candidatePassword) {
    return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
