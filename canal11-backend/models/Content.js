const mongoose = require('mongoose');

const contentSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'El nombre es requerido'],
            trim: true,
        },
        description: {
            type: String,
            required: [true, 'La descripción es requerida'],
            trim: true,
        },
        year: {
            type: Number,
            required: [true, 'El año es requerido'],
            min: 2010,
            max: 2026,
        },
        audio: {
            type: String,
            enum: ['Español', 'Inglés', 'Portugués'],
            required: [true, 'El audio es requerido'],
        },
        tipo: {
            type: String,
            enum: [
                'Canal',
                'Película',
                'Serie',
                'Concierto',
                'Drama',
                'Documental',
                'Novela',
                'Animación',
            ],
            required: [true, 'El tipo es requerido'],
        },
        urlType: {
            type: String,
            enum: ['Drive', 'Otro'],
            required: [true, 'El tipo de URL es requerido'],
        },
        url: {
            type: String,
            required: [true, 'La URL es requerida'],
            trim: true,
        },
        creditCost: {
            type: Number,
            default: 1,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Content', contentSchema);
