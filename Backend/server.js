const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');
const fs = require('fs');
const https = require('https');
const Twilio = require('twilio');
require('dotenv').config();

// Modellar
const User = require('./User');
const Product = require('./Product');
const Order = require('./Order');
const Promocode = require('./Promocode');

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Yuklangan rasmlar papkasi
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir));

// Muhit o'zgaruvchilari
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'chargestore_secret_key_2026';
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'admin@chargestore.uz').toLowerCase().trim();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';
const MONGO_URL = process.env.MONGO_URL || 'mongodb://127.0.0.1:27017/chargestore';

// Kategoriya bo'yicha zaxira rasmlar
const categoryImages = {
    'Ekran': 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80',
    'Batareya': 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=900&q=80',
    'Korpus': 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=900&q=80',
    'Kamera': 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=80',
    'Zaryad Porti': 'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=900&q=80',
    'Kabel': 'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=900&q=80',
    'Aksessuar': 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=900&q=80',
    'Power Bank': 'https://images.unsplash.com/photo-1609592424369-0268ec3b7b65?auto=format&fit=crop&w=900&q=80',
    'Sensor': 'https://images.unsplash.com/photo-1556656793-08538906a9f8?auto=format&fit=crop&w=900&q=80',
    'Plata': 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80',
    'Chexol': 'https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?auto=format&fit=crop&w=900&q=80',
    'Audio': 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=900&q=80',
    'Quvvatlagich': 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=900&q=80'
};

function enhanceProduct(p) {
    const obj = p.toObject ? p.toObject() : { ...p };
    const rawImg = typeof obj.image === 'string' ? obj.image.trim() : '';
    let validImg = '';
    if (/^https?:\/\//i.test(rawImg) || rawImg.startsWith('data:image/') || rawImg.startsWith('/uploads/')) {
        validImg = rawImg;
    }
    obj.image = validImg || categoryImages[obj.category] || categoryImages['Aksessuar'];
    if (!obj.rating) obj.rating = 5.0;
    if (obj.reviewsCount === undefined) obj.reviewsCount = (obj.reviews && obj.reviews.length) || 0;
    return obj;
}

// Telegram orqali yangi buyurtma xabari yuborish
function sendTelegramNotification(order) {
    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    const itemsList = (order.items || []).map((i, idx) => 
        `${idx + 1}. ${i.title} x${i.quantity || 1} — ${Number(i.price).toLocaleString()} so'm`
    ).join('\n');

    const paymentMap = {
        cash: "Naqd pul (yetkazilganda)",
        click: "Click orqali to'lov",
        payme: "Payme orqali to'lov",
        card: "Plastik karta orqali",
        installment: `⏳ Muddatli to'lov (${order.installmentMonths || 3} oy / oyiga ${Number(order.installmentMonthlyPrice || 0).toLocaleString()} so'm)`
    };

    const deliveryText = order.deliveryType === 'express'
        ? "⚡ 2 Soatlik Express (+25 000 so'm)"
        : (order.deliveryFee === 0 ? "🟢 Standart (BEPUL)" : `🟢 Standart (+${order.deliveryFee.toLocaleString()} so'm)`);

    const tgUserText = (order.telegramUser && order.telegramUser.username)
        ? `💬 Telegram: @${order.telegramUser.username}\n`
        : '';

    const gpsText = (order.gpsLocation && order.gpsLocation.lat && order.gpsLocation.lng)
        ? `📍 GPS Xarita: https://maps.google.com/?q=${order.gpsLocation.lat},${order.gpsLocation.lng}\n`
        : '';

    const text = `🛒 YANGI BUYURTMA KELIB TUSHDI!\n\n` +
        `🆔 Buyurtma ID: #${order._id.toString().slice(-6)}\n` +
        `👤 Mijoz: ${order.customerName}\n` +
        `📞 Tel: ${order.customerPhone}\n` +
        tgUserText +
        `📍 Manzil: ${order.shippingAddress || "Ko'rsatilmagan"}\n` +
        gpsText +
        `🚚 Yetkazish: ${deliveryText}\n` +
        `🛡️ Kafolat: 6 oy (Kodi: ${order.warrantyCode || 'CZ-WAR-2026'})\n` +
        `💳 To'lov: ${paymentMap[order.paymentMethod] || order.paymentMethod}\n` +
        (order.promoCode ? `🎟 Promokod: ${order.promoCode} (-${Number(order.discountAmount || 0).toLocaleString()} so'm)\n` : '') +
        `\n📦 Mahsulotlar:\n${itemsList}\n\n` +
        `💰 JAMI TO'LOV: ${Number(order.finalPrice || order.totalPrice).toLocaleString()} so'm\n` +
        `⏰ Vaqt: ${new Date().toLocaleString('uz-UZ')}`;

    if (token && chatId && !token.includes('BOT_TOKEN')) {
        try {
            const data = JSON.stringify({
                chat_id: chatId,
                text: text
            });

            const options = {
                hostname: 'api.telegram.org',
                port: 443,
                path: `/bot${token}/sendMessage`,
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Content-Length': Buffer.byteLength(data)
                }
            };

            const req = https.request(options, (res) => {
                res.on('data', () => {});
            });
            req.on('error', (err) => {
                console.error('Telegram notification xatosi:', err.message);
            });
            req.write(data);
            req.end();
        } catch (e) {
            console.error('Telegram send exception:', e.message);
        }
    } else {
        console.log(`[TELEGRAM BILDIRISHNOMA] Buyurtma #${order._id.toString().slice(-6)} qabul qilindi!\nMijoz: ${order.customerName} | Tel: ${order.customerPhone} | Summa: ${order.finalPrice || order.totalPrice} so'm`);
    }
}

// SMS yuborish
const sendSMS = async (to, message) => {
    const sid = process.env.TWILIO_ACCOUNT_SID;
    const token = process.env.TWILIO_AUTH_TOKEN;
    const from = process.env.TWILIO_FROM;

    if (sid && token && from && !sid.includes('XXXXX')) {
        try {
            const client = Twilio(sid, token);
            await client.messages.create({ body: message, from, to });
            return { success: true };
        } catch (err) {
            console.error('Twilio SMS xatosi:', err.message);
            return { success: false, error: err.message };
        }
    } else {
        console.log(`[SMS KONSOL]: Qabul qiluvchi: ${to} | Xabar: ${message}`);
        return { success: true, simulated: true };
    }
};

// Autentifikatsiya Middleware
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

    if (!token) {
        return res.status(401).json({ success: false, message: 'Autentifikatsiya talab qilinadi' });
    }

    jwt.verify(token, JWT_SECRET, (err, decoded) => {
        if (err) {
            return res.status(401).json({ success: false, message: 'Yaroqsiz token' });
        }
        req.user = decoded;
        next();
    });
}

function requireAdmin(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

    if (!token) {
        return res.status(401).json({ success: false, message: 'Admin huquqi talab qilinadi' });
    }

    jwt.verify(token, JWT_SECRET, (err, decoded) => {
        if (err || !decoded || decoded.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Faqat admin uchun ruxsat' });
        }
        req.user = decoded;
        next();
    });
}

// Boshlang'ich Promokodlar
const defaultPromocodes = [
    { code: 'CHARGE10', type: 'percent', value: 10, minOrderAmount: 50000, isActive: true },
    { code: 'YANGI2026', type: 'percent', value: 15, minOrderAmount: 100000, isActive: true },
    { code: 'BEPUL25', type: 'fixed', value: 25000, minOrderAmount: 150000, isActive: true }
];

async function ensureDefaultPromocodes() {
    try {
        const count = await Promocode.countDocuments();
        if (count === 0) {
            await Promocode.insertMany(defaultPromocodes);
            console.log(`Promokodlar yuklandi: ${defaultPromocodes.length} ta`);
        }
    } catch (e) {
        console.error('Promocode bootstrap xatosi:', e.message);
    }
}

// Boshlang'ich Admin
async function ensureDefaultAdmin() {
    try {
        const adminExists = await User.findOne({ email: ADMIN_EMAIL });
        if (!adminExists) {
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, salt);
            const admin = new User({
                name: 'Admin',
                email: ADMIN_EMAIL,
                password: hashedPassword,
                phone: '+998900000000',
                role: 'admin',
                isPhoneVerified: true
            });
            await admin.save();
            console.log(`Default admin yaratildi: ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`);
        } else if (adminExists.role !== 'admin') {
            adminExists.role = 'admin';
            await adminExists.save();
        }
    } catch (err) {
        console.error('Admin bootstrap xatosi:', err.message);
    }
}

// MongoDB Ulanishi
mongoose.connect(MONGO_URL)
    .then(async () => {
        console.log('MongoDB bazasiga muvaffaqiyatli ulandi!');
        await ensureDefaultAdmin();
        await ensureDefaultPromocodes();
    })
    .catch(err => {
        console.error('MongoDB ulanish xatosi:', err.message);
    });

// ==========================================
// 1. AUTH & USER API
// ==========================================

// Ro'yxatdan o'tish
app.post('/api/register', async (req, res) => {
    try {
        let { name, email, password, role, phone } = req.body || {};

        if (!name || !email || !password) {
            return res.status(400).json({ success: false, message: "Iltimos, ism, email va parol maydonlarini to'ldiring" });
        }

        name = String(name).trim();
        email = String(email).toLowerCase().trim();
        phone = phone ? String(phone).trim() : '';

        if (typeof password !== 'string' || password.length < 6) {
            return res.status(400).json({ success: false, message: "Parol kamida 6 belgidan iborat bo'lishi kerak" });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(409).json({ success: false, message: "Bu email allaqachon ro'yxatdan o'tgan" });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        let verificationCode = '';
        if (phone) {
            verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
        }

        const newUser = new User({
            name,
            email,
            password: hashedPassword,
            role: 'user',
            phone: phone || undefined,
            isPhoneVerified: !phone,
            phoneVerificationCode: verificationCode,
            phoneVerificationAttempts: 0,
            phoneVerificationExpires: phone ? new Date(Date.now() + 15 * 60 * 1000) : undefined
        });

        await newUser.save();

        if (phone && verificationCode) {
            await sendSMS(phone, `Sizning ChargeStore tasdiqlash kodingiz: ${verificationCode}`);
        }

        const exposeDevCode = !process.env.TWILIO_ACCOUNT_SID && process.env.NODE_ENV !== 'production';

        res.status(201).json({
            success: true,
            message: "Foydalanuvchi muvaffaqiyatli ro'yxatdan o'tdi",
            verificationCode: (exposeDevCode && verificationCode) ? verificationCode : undefined,
            data: { 
                id: newUser._id, 
                name: newUser.name, 
                email: newUser.email, 
                role: newUser.role, 
                phone: newUser.phone,
                isPhoneVerified: newUser.isPhoneVerified
            }
        });
    } catch (error) {
        if (error && error.code === 11000) {
            return res.status(409).json({ success: false, message: "Bu email allaqachon ro'yxatdan o'tgan" });
        }
        res.status(500).json({ success: false, message: 'Serverda xatolik yuz berdi' });
    }
});

// Telefon tasdiqlash
app.post('/api/verify-phone', async (req, res) => {
    try {
        let { email, phone, code } = req.body || {};
        if (!code || !(email || phone)) {
            return res.status(400).json({ success: false, message: 'Email/telefon va tasdiqlash kodini yuboring' });
        }

        email = email ? String(email).toLowerCase().trim() : null;
        phone = phone ? String(phone).trim() : null;
        code = String(code).trim();

        const query = email ? { email } : { phone };
        const user = await User.findOne(query);

        if (!user) return res.status(404).json({ success: false, message: 'Foydalanuvchi topilmadi' });

        if (user.isPhoneVerified) {
            const token = jwt.sign({ id: user._id, role: user.role, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
            return res.json({ 
                success: true, 
                message: 'Telefon allaqachon tasdiqlangan',
                token,
                user: { id: user._id, name: user.name, email: user.email, role: user.role, phone: user.phone }
            });
        }

        if (user.phoneVerificationExpires && user.phoneVerificationExpires < new Date()) {
            return res.status(400).json({ success: false, message: 'Kod muddati tugagan. Iltimos, yangi kod so‘rang.' });
        }

        if (typeof user.phoneVerificationAttempts === 'number' && user.phoneVerificationAttempts >= 3) {
            return res.status(429).json({ success: false, message: 'Urinishlar 3 martadan oshdi. Yangi kod so‘rang.' });
        }

        if (String(user.phoneVerificationCode).trim() !== code) {
            user.phoneVerificationAttempts = (user.phoneVerificationAttempts || 0) + 1;
            await user.save();
            const attemptsLeft = Math.max(0, 3 - user.phoneVerificationAttempts);
            return res.status(400).json({ success: false, message: `Noto'g'ri kod. ${attemptsLeft} urinish qoldi.` });
        }

        user.isPhoneVerified = true;
        user.phoneVerificationCode = '';
        user.phoneVerificationAttempts = 0;
        user.phoneVerificationExpires = undefined;
        await user.save();

        const token = jwt.sign({ id: user._id, role: user.role, email: user.email }, JWT_SECRET, { expiresIn: '7d' });

        res.json({ 
            success: true, 
            message: 'Telefon raqam tasdiqlandi',
            token,
            user: { id: user._id, name: user.name, email: user.email, role: user.role, phone: user.phone }
        });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Serverda xatolik yuz berdi' });
    }
});

// Qayta kod yuborish
app.post('/api/resend-code', async (req, res) => {
    try {
        let { email, phone } = req.body || {};
        if (!(email || phone)) {
            return res.status(400).json({ success: false, message: 'Email yoki telefon kiriting' });
        }

        email = email ? String(email).toLowerCase().trim() : null;
        phone = phone ? String(phone).trim() : null;

        const query = email ? { email } : { phone };
        const user = await User.findOne(query);

        if (!user) return res.status(404).json({ success: false, message: 'Foydalanuvchi topilmadi' });
        if (user.isPhoneVerified) return res.status(400).json({ success: false, message: 'Telefon allaqachon tasdiqlangan' });

        const now = new Date();
        const windowStart = user.phoneResendWindowStart || null;
        if (!windowStart || (now - windowStart) > 60 * 60 * 1000) {
            user.phoneResendCount = 0;
            user.phoneResendWindowStart = now;
        }

        if (user.phoneResendCount >= 3) {
            return res.status(429).json({ success: false, message: 'Qayta kod so‘rash limiti oshdi (1 soatda 3 ta).' });
        }

        const newCode = Math.floor(100000 + Math.random() * 900000).toString();
        user.phoneVerificationCode = newCode;
        user.phoneVerificationAttempts = 0;
        user.phoneVerificationExpires = new Date(Date.now() + 15 * 60 * 1000);
        user.phoneResendCount = (user.phoneResendCount || 0) + 1;
        user.phoneResendWindowStart = user.phoneResendWindowStart || now;
        await user.save();

        const toNumber = user.phone || phone;
        await sendSMS(toNumber, `Sizning ChargeStore tasdiqlash kodingiz: ${newCode}`);

        return res.json({ 
            success: true, 
            message: 'Yangi kod yuborildi',
            verificationCode: process.env.TWILIO_ACCOUNT_SID ? undefined : newCode 
        });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Serverda xatolik yuz berdi' });
    }
});

// Tizimga kirish (Login)
app.post('/api/login', async (req, res) => {
    try {
        let { email, password } = req.body || {};

        if (!email || !password) {
            return res.status(400).json({ success: false, message: "Email va parolni kiriting" });
        }

        email = String(email).toLowerCase().trim();

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ success: false, message: "Foydalanuvchi topilmadi" });
        }

        if (user.isBlacklisted) {
            return res.status(403).json({ 
                success: false, 
                message: `Hisobingiz bloklangan! Sabab: ${user.blacklistReason || 'Qoidabuzarlik'}` 
            });
        }

        let isMatch = false;
        if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
            isMatch = true;
        } else if (typeof user.password === 'string' && user.password.startsWith('$2')) {
            try {
                isMatch = await bcrypt.compare(password, user.password);
            } catch (err) {
                isMatch = false;
            }
        }

        if (!isMatch) {
            return res.status(400).json({ success: false, message: "Parol noto'g'ri" });
        }

        const role = (email === ADMIN_EMAIL || user.role === 'admin') ? 'admin' : user.role;
        const token = jwt.sign(
            { id: user._id, role, email: user.email }, 
            JWT_SECRET, 
            { expiresIn: '7d' }
        );

        res.json({
            success: true,
            message: role === 'admin' ? "Admin tizimga kirdi" : "Tizimga muvaffaqiyatli kirdingiz",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: role,
                phone: user.phone,
                isPhoneVerified: user.isPhoneVerified
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Serverda xatolik yuz berdi' });
    }
});

// Foydalanuvchilar (Admin)
app.get('/api/users', requireAdmin, async (req, res) => {
    try {
        const users = await User.find().select('-password').sort({ createdAt: -1 });
        res.json({ success: true, data: users });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Foydalanuvchilarni olishda xatolik' });
    }
});

// Foydalanuvchini qora ro'yxatga olish / chiqarish
app.put('/api/users/:id/blacklist', requireAdmin, async (req, res) => {
    try {
        const { isBlacklisted, reason } = req.body || {};
        const user = await User.findByIdAndUpdate(
            req.params.id,
            { 
                isBlacklisted: !!isBlacklisted, 
                blacklistReason: reason || (isBlacklisted ? 'Admin tomonidan bloklandi' : '') 
            },
            { new: true }
        ).select('-password');

        if (!user) return res.status(404).json({ success: false, message: "Foydalanuvchi topilmadi" });

        res.json({
            success: true,
            message: isBlacklisted ? "Foydalanuvchi qora ro'yxatga qo'shildi" : "Foydalanuvchi blokdan chiqarildi",
            data: user
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Serverda xatolik yuz berdi' });
    }
});

// ==========================================
// 2. MAHSULOTLAR VA SHARHLAR API
// ==========================================

// Mahsulotlar ro'yxati (kengaytirilgan qidiruv va filtrlar bilan)
app.get('/api/products', async (req, res) => {
    try {
        const { category, search, minPrice, maxPrice, sort, badge } = req.query;
        const filter = {};

        if (category && category !== 'all') {
            filter.category = category;
        }

        if (badge) {
            filter.badge = badge;
        }

        if (minPrice || maxPrice) {
            filter.price = {};
            if (minPrice) filter.price.$gte = Number(minPrice);
            if (maxPrice) filter.price.$lte = Number(maxPrice);
        }

        if (search) {
            const escaped = String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const regex = new RegExp(escaped, 'i');
            filter.$or = [
                { title: regex },
                { category: regex },
                { spec: regex }
            ];
        }

        let query = Product.find(filter);

        if (sort === 'cheap') {
            query = query.sort({ price: 1 });
        } else if (sort === 'expensive') {
            query = query.sort({ price: -1 });
        } else if (sort === 'rating') {
            query = query.sort({ rating: -1 });
        } else {
            query = query.sort({ createdAt: -1 });
        }

        const products = await query.exec();
        const enhanced = products.map(enhanceProduct);

        res.json({ success: true, count: enhanced.length, data: enhanced });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Mahsulotlarni olishda xatolik yuz berdi' });
    }
});

// Barcha kategoriyalar
app.get('/api/products/categories', async (req, res) => {
    try {
        const categories = await Product.distinct('category');
        res.json({ success: true, data: categories });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Kategoriyalarni olishda xatolik' });
    }
});

// Bitta mahsulot
app.get('/api/products/:id', async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) return res.status(404).json({ success: false, message: 'Mahsulot topilmadi' });
        res.json({ success: true, data: enhanceProduct(product) });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Mahsulotni yuklashda xatolik' });
    }
});

// Mahsulotga sharh va reyting qo'shish (Reviews & Ratings)
app.post('/api/products/:id/reviews', async (req, res) => {
    try {
        const { userName, rating, comment } = req.body || {};

        if (!userName || !rating || !comment) {
            return res.status(400).json({ success: false, message: "Ism, baho (1-5) va sharh matni majburiy" });
        }

        const numRating = Number(rating);
        if (isNaN(numRating) || numRating < 1 || numRating > 5) {
            return res.status(400).json({ success: false, message: "Baho 1 dan 5 gacha bo'lishi kerak" });
        }

        const product = await Product.findById(req.params.id);
        if (!product) return res.status(404).json({ success: false, message: 'Mahsulot topilmadi' });

        if (!product.reviews) product.reviews = [];
        product.reviews.push({
            userName: String(userName).trim(),
            rating: numRating,
            comment: String(comment).trim(),
            createdAt: new Date()
        });

        // O'rtacha reytingni qayta hisoblash
        const sum = product.reviews.reduce((acc, rev) => acc + (rev.rating || 5), 0);
        product.reviewsCount = product.reviews.length;
        product.rating = Number((sum / product.reviews.length).toFixed(1));

        await product.save();
        res.status(201).json({ 
            success: true, 
            message: 'Sharhingiz qabul qilindi, rahmat!', 
            data: enhanceProduct(product) 
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Sharh qo\'shishda xatolik yuz berdi' });
    }
});

// Rasm yuklash API (Kompyuter yoki telefondan rasm yuklash)
app.post('/api/upload', requireAdmin, (req, res) => {
    try {
        const { image } = req.body || {};
        if (!image) {
            return res.status(400).json({ success: false, message: "Rasm ma'lumoti topilmadi" });
        }

        // Agar Data URL (base64) bo'lsa
        if (image.startsWith('data:image/')) {
            const matches = image.match(/^data:image\/([a-zA-Z0-9+]+);base64,(.+)$/);
            if (!matches || matches.length !== 3) {
                return res.status(400).json({ success: false, message: "Noto'g'ri rasm formati" });
            }
            let ext = matches[1].toLowerCase();
            if (ext === 'jpeg') ext = 'jpg';
            const allowedExts = ['png', 'jpg', 'webp', 'gif'];
            if (!allowedExts.includes(ext)) {
                return res.status(400).json({ success: false, message: "Faqat PNG, JPG, WEBP yoki GIF rasmlar qabul qilinadi" });
            }

            const buffer = Buffer.from(matches[2], 'base64');
            if (buffer.length > 5 * 1024 * 1024) {
                return res.status(400).json({ success: false, message: "Rasm hajmi 5MB dan oshmasligi kerak" });
            }
            const filename = `prod_${Date.now()}_${Math.floor(Math.random() * 10000)}.${ext}`;
            const destPath = path.join(uploadsDir, filename);

            fs.writeFileSync(destPath, buffer);
            const fileUrl = `/uploads/${filename}`;
            return res.json({ success: true, message: "Rasm muvaffaqiyatli yuklandi!", url: fileUrl });
        } else if (/^https?:\/\//i.test(image)) {
            return res.json({ success: true, url: image });
        } else {
            return res.status(400).json({ success: false, message: "Faqat rasm fayllari yoki URL qabul qilinadi" });
        }
    } catch (err) {
        console.error("Rasm yuklashda xatolik:", err);
        res.status(500).json({ success: false, message: "Rasmni yuklashda xatolik yuz berdi" });
    }
});

// Mahsulot qo'shish (Admin)
app.post('/api/products', requireAdmin, async (req, res) => {
    try {
        const { title, category, spec, price, badge, image } = req.body || {};

        if (!title || !category || price === undefined) {
            return res.status(400).json({ success: false, message: 'Nomi, kategoriya va narx majburiy' });
        }

        const newProduct = new Product({
            title: String(title).trim(),
            category: String(category).trim(),
            spec: spec ? String(spec).trim() : '',
            price: Number(price),
            badge: badge ? String(badge).trim() : null,
            image: image ? String(image).trim() : '',
            rating: 5.0,
            reviewsCount: 0,
            reviews: []
        });

        await newProduct.save();
        res.status(201).json({ success: true, message: 'Mahsulot muvaffaqiyatli qo\'shildi', data: enhanceProduct(newProduct) });
    } catch (error) {
        res.status(400).json({ success: false, message: 'Mahsulotni saqlashda xatolik yuz berdi' });
    }
});

// Mahsulotni tahrirlash (Admin)
app.put('/api/products/:id', requireAdmin, async (req, res) => {
    try {
        const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!product) return res.status(404).json({ success: false, message: 'Mahsulot topilmadi' });
        res.json({ success: true, message: 'Mahsulot yangilandi', data: enhanceProduct(product) });
    } catch (error) {
        res.status(400).json({ success: false, message: 'Mahsulotni yangilashda xatolik' });
    }
});

// Mahsulotni o'chirish (Admin)
app.delete('/api/products/:id', requireAdmin, async (req, res) => {
    try {
        const product = await Product.findByIdAndDelete(req.params.id);
        if (!product) return res.status(404).json({ success: false, message: 'Mahsulot topilmadi' });
        res.json({ success: true, message: 'Mahsulot o\'chirildi' });
    } catch (error) {
        res.status(400).json({ success: false, message: 'Mahsulotni o\'chirishda xatolik' });
    }
});

// ==========================================
// 3. PROMOKODLAR API
// ==========================================

// Promokodni tekshirish va chegirma hisoblash
app.post('/api/promocodes/apply', async (req, res) => {
    try {
        const { code, totalAmount } = req.body || {};
        if (!code) {
            return res.status(400).json({ success: false, message: 'Promokod kiritilmadi' });
        }

        const promo = await Promocode.findOne({ code: String(code).toUpperCase().trim(), isActive: true });
        if (!promo) {
            return res.status(404).json({ success: false, message: 'Bunday promokod mavjud emas yoki muddati o\'tgan' });
        }

        const orderTotal = Number(totalAmount || 0);
        if (promo.minOrderAmount && orderTotal < promo.minOrderAmount) {
            return res.status(400).json({ 
                success: false, 
                message: `Bu promokod kamida ${promo.minOrderAmount.toLocaleString()} so'mlik xaridlar uchun amal qiladi` 
            });
        }

        let discount = 0;
        if (promo.type === 'percent') {
            discount = Math.round((orderTotal * promo.value) / 100);
        } else {
            discount = promo.value;
        }

        discount = Math.min(discount, orderTotal);
        const finalPrice = Math.max(0, orderTotal - discount);

        res.json({
            success: true,
            code: promo.code,
            discountAmount: discount,
            finalPrice,
            message: `Chegirma qo'llandi: ${discount.toLocaleString()} so'm tejab qoldingiz!`
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Promokodni tekshirishda xatolik yuz berdi' });
    }
});

// Barcha promokodlar (Admin)
app.get('/api/promocodes', requireAdmin, async (req, res) => {
    try {
        const promos = await Promocode.find().sort({ createdAt: -1 });
        res.json({ success: true, data: promos });
    } catch (e) {
        res.status(500).json({ success: false, message: 'Promokodlarni olishda xatolik' });
    }
});

// Yangi promokod yaratish (Admin)
app.post('/api/promocodes', requireAdmin, async (req, res) => {
    try {
        const { code, type, discountType, value, discountValue, minOrderAmount } = req.body || {};
        const finalValue = value !== undefined ? Number(value) : Number(discountValue);
        const finalType = type || discountType || 'percent';

        if (!code || isNaN(finalValue)) {
            return res.status(400).json({ success: false, message: "Promokod kodi va chegirma miqdori majburiy" });
        }
        const cleanCode = String(code).trim().toUpperCase();
        const existing = await Promocode.findOne({ code: cleanCode });
        if (existing) {
            return res.status(400).json({ success: false, message: "Bu promokod allaqachon mavjud" });
        }
        const newPromo = await Promocode.create({
            code: cleanCode,
            type: finalType,
            value: finalValue,
            minOrderAmount: Number(minOrderAmount) || 0,
            isActive: true
        });
        res.status(201).json({ success: true, message: "Yangi promokod yaratildi!", data: newPromo });
    } catch (e) {
        console.error("Promocode create error:", e);
        res.status(500).json({ success: false, message: "Promokod yaratishda xatolik" });
    }
});

// Promokodni o'chirish (Admin)
app.delete('/api/promocodes/:id', requireAdmin, async (req, res) => {
    try {
        const deleted = await Promocode.findByIdAndDelete(req.params.id);
        if (!deleted) return res.status(404).json({ success: false, message: "Promokod topilmadi" });
        res.json({ success: true, message: "Promokod o'chirildi" });
    } catch (e) {
        res.status(500).json({ success: false, message: "Promokodni o'chirishda xatolik" });
    }
});

// ==========================================
// 4. BUYURTMALAR (ORDERS) API
// ==========================================

// Yangi buyurtma yaratish
app.post('/api/orders', async (req, res) => {
    try {
        const { 
            items, 
            totalPrice, 
            customerName, 
            customerEmail, 
            customerPhone, 
            shippingAddress, 
            paymentMethod, 
            promoCode, 
            discountAmount,
            deliveryType,
            telegramUser,
            gpsLocation,
            installmentMonths,
            installmentMonthlyPrice
        } = req.body || {};

        if (!Array.isArray(items) || !items.length) {
            return res.status(400).json({ success: false, message: 'Savat bo\'sh' });
        }

        if (!customerName || !customerPhone) {
            return res.status(400).json({ success: false, message: 'Ism va telefon raqami majburiy' });
        }

        let userId = null;
        try {
            const auth = req.headers.authorization || '';
            if (auth && auth.startsWith('Bearer ')) {
                const token = auth.replace('Bearer ', '');
                const payload = jwt.verify(token, JWT_SECRET);
                if (payload && payload.id) userId = String(payload.id);
            }
        } catch (e) {
            userId = null;
        }

        // Server tarafda mahsulot narxlari va promokodni bazadan tekshirish
        const verifiedItems = [];
        for (const item of items) {
            const qty = Math.max(1, Math.floor(Number(item.quantity) || 1));
            let dbProduct = null;
            if (item.productId && mongoose.Types.ObjectId.isValid(String(item.productId))) {
                dbProduct = await Product.findById(item.productId);
            }
            if (!dbProduct) {
                return res.status(400).json({ success: false, message: `Mahsulot topilmadi: ${item.title || item.productId || ''}` });
            }
            verifiedItems.push({
                productId: String(dbProduct._id),
                title: dbProduct.title,
                price: dbProduct.price,
                quantity: qty,
                image: dbProduct.image || item.image || ''
            });
        }

        const calculatedTotal = verifiedItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

        let discount = 0;
        let appliedPromoCode = null;
        if (promoCode) {
            const cleanCode = String(promoCode).toUpperCase().trim();
            const promo = await Promocode.findOne({ code: cleanCode, isActive: true });
            if (promo && (!promo.expiresAt || promo.expiresAt > new Date()) && (!promo.minOrderAmount || calculatedTotal >= promo.minOrderAmount)) {
                discount = promo.type === 'percent'
                    ? Math.round((calculatedTotal * promo.value) / 100)
                    : promo.value;
                discount = Math.min(discount, calculatedTotal);
                appliedPromoCode = promo.code;
            }
        }

        // Yetkazib berish narxini hisoblash
        let deliveryFee = 0;
        const isExpress = deliveryType === 'express';
        if (isExpress) {
            deliveryFee = 25000; // Express 2 soat
        } else {
            // Standart: 200 000 so'mdan oshsa bepul, bo'lmasa 15 000 so'm
            deliveryFee = calculatedTotal >= 200000 ? 0 : 15000;
        }

        const finalPrice = Math.max(0, calculatedTotal - discount + deliveryFee);
        const warrantyCode = 'CZ-WAR-' + Math.floor(100000 + Math.random() * 900000);

        const order = new Order({
            items: verifiedItems,
            totalPrice: calculatedTotal,
            discountAmount: discount,
            deliveryFee,
            deliveryType: isExpress ? 'express' : 'standard',
            finalPrice,
            promoCode: appliedPromoCode,
            userId,
            customerName: String(customerName).trim(),
            customerEmail: customerEmail ? String(customerEmail).toLowerCase().trim() : '',
            customerPhone: String(customerPhone).trim(),
            shippingAddress: shippingAddress ? String(shippingAddress).trim() : 'Yetkazib berish manzili ko\'rsatilmagan',
            paymentMethod: paymentMethod || 'cash',
            installmentMonths: installmentMonths ? Number(installmentMonths) : null,
            installmentMonthlyPrice: installmentMonthlyPrice ? Number(installmentMonthlyPrice) : null,
            gpsLocation: gpsLocation && gpsLocation.lat ? { lat: Number(gpsLocation.lat), lng: Number(gpsLocation.lng) } : undefined,
            warrantyCode,
            telegramUser: telegramUser || undefined,
            status: 'new'
        });

        await order.save();

        // Telegram Bot orqali bildirishnoma yuborish
        sendTelegramNotification(order);

        res.status(201).json({ 
            success: true, 
            message: 'Buyurtmangiz muvaffaqiyatli qabul qilindi! Tez orada operator siz bilan bog\'lanadi.', 
            data: order 
        });
    } catch (error) {
        console.error('Create order error:', error);
        res.status(500).json({ success: false, message: 'Buyurtma yaratishda xatolik yuz berdi' });
    }
});

// Barcha buyurtmalar (Admin)
app.get('/api/orders', requireAdmin, async (req, res) => {
    try {
        const orders = await Order.find().sort({ createdAt: -1 });
        res.json({ success: true, count: orders.length, data: orders });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Buyurtmalarni olishda xatolik' });
    }
});

// Buyurtmalarni qidirish / kuzatish (Mijoz uchun telefon raqam yoki ID bo'yicha)
app.get('/api/orders/track', async (req, res) => {
    try {
        const { phone, orderId } = req.query;
        let query = {};
        if (orderId) {
            query._id = orderId;
        } else if (phone) {
            query.customerPhone = phone.trim();
        } else {
            return res.status(400).json({ success: false, message: 'Telefon raqam yoki buyurtma ID sini kiriting' });
        }

        const orders = await Order.find(query).sort({ createdAt: -1 });
        res.json({ success: true, data: orders });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Buyurtmalarni topishda xatolik' });
    }
});

// Bitta buyurtma tafsiloti
app.get('/api/orders/:id', authenticateToken, async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        if (!order) return res.status(404).json({ success: false, message: 'Buyurtma topilmadi' });
        if (req.user.role !== 'admin' && String(order.userId || '') !== String(req.user.id)) {
            return res.status(403).json({ success: false, message: 'Ruxsat berilmagan' });
        }
        res.json({ success: true, data: order });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Buyurtmani olishda xatolik' });
    }
});

// Buyurtma holatini yangilash (Admin)
app.put('/api/orders/:id/status', requireAdmin, async (req, res) => {
    try {
        const { status, note } = req.body || {};
        if (!status) return res.status(400).json({ success: false, message: 'Status maydoni majburiy' });

        const updateData = { status };
        if (note) updateData.statusNote = String(note).trim();

        const order = await Order.findByIdAndUpdate(req.params.id, updateData, { new: true });
        if (!order) return res.status(404).json({ success: false, message: 'Buyurtma topilmadi' });

        res.json({ success: true, message: 'Buyurtma holati yangilandi', data: order });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Buyurtma holatini yangilashda xatolik' });
    }
});

// ==========================================
// 5. STATISTIKA DASHBOARDI (ADMIN)
// ==========================================

app.get('/api/admin/stats', requireAdmin, async (req, res) => {
    try {
        const totalProducts = await Product.countDocuments();
        const totalUsers = await User.countDocuments();
        const totalOrders = await Order.countDocuments();

        const orders = await Order.find();
        const totalRevenue = orders.reduce((sum, ord) => sum + (ord.finalPrice || ord.totalPrice || 0), 0);

        const statusCounts = {
            new: 0,
            processing: 0,
            shipped: 0,
            completed: 0,
            cancelled: 0
        };

        orders.forEach(o => {
            const st = o.status || 'new';
            statusCounts[st] = (statusCounts[st] || 0) + 1;
        });

        const recentOrders = await Order.find().sort({ createdAt: -1 }).limit(5);

        res.json({
            success: true,
            data: {
                totalRevenue,
                totalOrders,
                totalProducts,
                totalUsers,
                statusCounts,
                recentOrders
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Statistikani olishda xatolik' });
    }
});

// Telegram Test
app.post('/api/telegram/test', requireAdmin, async (req, res) => {
    try {
        const { botToken, chatId } = req.body || {};
        const token = botToken || process.env.TELEGRAM_BOT_TOKEN;
        const targetChatId = chatId || process.env.TELEGRAM_CHAT_ID;

        if (!token || !targetChatId) {
            return res.status(400).json({ success: false, message: 'Bot Token va Chat ID kiritilishi shart' });
        }

        const testMsg = `⚡ ChargeZone Telegram Bot Sinovi Muvaffaqiyatli!\n\n` +
            `✅ Bot serverga muvaffaqiyatli ulandi.\n` +
            `⏰ Vaqt: ${new Date().toLocaleString('uz-UZ')}\n` +
            `🛒 Yangi buyurtmalar avtomatik ushbu chatga kelib tushadi!`;

        const data = JSON.stringify({
            chat_id: targetChatId,
            text: testMsg
        });

        const options = {
            hostname: 'api.telegram.org',
            port: 443,
            path: `/bot${token}/sendMessage`,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(data)
            }
        };

        const tgReq = https.request(options, (tgRes) => {
            let respBody = '';
            tgRes.on('data', chunk => respBody += chunk);
            tgRes.on('end', () => {
                try {
                    const parsed = JSON.parse(respBody);
                    if (parsed.ok) {
                        return res.json({ success: true, message: 'Telegramga sinov xabari yuborildi! ✅' });
                    } else {
                        return res.status(400).json({ success: false, message: parsed.description || 'Telegram xatosi' });
                    }
                } catch(e) {
                    return res.json({ success: true, message: 'Telegram xabari yuborildi!' });
                }
            });
        });

        tgReq.on('error', (err) => {
            res.status(500).json({ success: false, message: 'Telegramga ulanishda xatolik: ' + err.message });
        });

        tgReq.write(data);
        tgReq.end();
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// Status
app.get('/api/status', (req, res) => {
    res.json({
        success: true,
        message: 'ChargeStore API serveri faol ishlayapti!',
        database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
        features: ['telegram_bot', 'promocodes', 'reviews_ratings', 'wishlist_sync', 'order_tracking'],
        timestamp: new Date().toISOString()
    });
});

app.listen(PORT, () => {
    console.log(`ChargeStore Backend server http://localhost:${PORT} manzilida ishlamoqda...`);
});
