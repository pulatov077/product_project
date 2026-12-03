const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
    userName: { type: String, required: true, trim: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, trim: true },
    createdAt: { type: Date, default: Date.now }
}, { _id: true });

const productSchema = new mongoose.Schema({
    title: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    spec: { type: String, default: '', trim: true },
    price: { type: Number, required: true, min: 0 },
    badge: { type: String, default: null, trim: true },
    image: { type: String, default: '', trim: true },
    inStock: { type: Boolean, default: true },
    rating: { type: Number, default: 5 },
    reviewsCount: { type: Number, default: 0 },
    reviews: [reviewSchema]
}, { timestamps: true });

// Text index for search functionality
productSchema.index({ title: 'text', category: 'text', spec: 'text' });

module.exports = mongoose.model('Product', productSchema);
