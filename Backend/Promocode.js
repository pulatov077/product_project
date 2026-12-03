const mongoose = require('mongoose');

const promocodeSchema = new mongoose.Schema({
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    type: { type: String, enum: ['percent', 'fixed'], default: 'percent' },
    value: { type: Number, required: true, min: 1 }, // e.g. 10 for 10%, or 25000 for 25000 so'm
    minOrderAmount: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    expiresAt: { type: Date }
}, { timestamps: true });

module.exports = mongoose.model('Promocode', promocodeSchema);
