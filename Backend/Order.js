const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
    productId: { type: String, default: '' },
    title: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, default: 1, min: 1 },
    image: { type: String, default: '' }
}, { _id: false });

const orderSchema = new mongoose.Schema({
    items: { type: [orderItemSchema], required: true },
    totalPrice: { type: Number, required: true, min: 0 },
    discountAmount: { type: Number, default: 0 },
    deliveryFee: { type: Number, default: 0 },
    deliveryType: { type: String, enum: ['standard', 'express'], default: 'standard' },
    finalPrice: { type: Number, default: 0 },
    promoCode: { type: String, default: null },
    userId: { type: String, default: null },
    customerName: { type: String, required: true, trim: true },
    customerEmail: { type: String, default: '', lowercase: true, trim: true },
    customerPhone: { type: String, required: true, trim: true },
    shippingAddress: { type: String, default: '', trim: true },
    paymentMethod: { 
        type: String, 
        enum: ['cash', 'click', 'payme', 'card', 'installment'], 
        default: 'cash' 
    },
    installmentMonths: { type: Number, default: null },
    installmentMonthlyPrice: { type: Number, default: null },
    gpsLocation: {
        lat: { type: Number, default: null },
        lng: { type: Number, default: null }
    },
    warrantyCode: { type: String, default: null },
    telegramUser: {
        id: { type: String, default: null },
        username: { type: String, default: null },
        firstName: { type: String, default: null }
    },
    status: { 
        type: String, 
        enum: ['new', 'processing', 'shipped', 'completed', 'cancelled'], 
        default: 'new' 
    },
    statusNote: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
