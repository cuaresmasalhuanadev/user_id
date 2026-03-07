const mongoose = require('mongoose');

const creditHistorySchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true,
        },
        packageId: {
            type: String,
            required: true,
        },
        packageLabel: {
            type: String,
            required: true,
        },
        credits: {
            type: Number,
            required: true,
        },
        price: {
            type: Number,
            required: true,
        },
        currency: {
            type: String,
            default: 'S/',
        },
        operationCode: {
            type: String,
            required: [true, 'El código de operación es requerido'],
            match: [/^\d{6,10}$/, 'El código debe tener entre 6 y 10 dígitos'],
        },
        assignedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model('CreditHistory', creditHistorySchema);
