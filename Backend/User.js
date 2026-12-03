const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    phone: { type: String, required: false, trim: true },
    isPhoneVerified: { type: Boolean, default: false },
    phoneVerificationCode: { type: String, default: '' },
    phoneVerificationAttempts: { type: Number, default: 0 },
    phoneVerificationExpires: { type: Date },
    phoneResendCount: { type: Number, default: 0 },
    phoneResendWindowStart: { type: Date },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    // Qora ro'yxat holati
    isBlacklisted: { type: Boolean, default: false },
    blacklistReason: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
