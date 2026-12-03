/**
 * ChargeZone Telegram Bot & Mini-App Companion
 * Zero-dependency pure Node.js Telegram Bot
 */
const https = require('https');
require('dotenv').config();

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const WEBAPP_URL = process.env.WEBAPP_URL || 'http://localhost:3000';

if (!BOT_TOKEN || BOT_TOKEN.includes('XXXXX') || BOT_TOKEN === 'your_bot_token_here') {
    console.log('⚠️ TELEGRAM_BOT_TOKEN o\'rnatilmagan yoki placeholder holatida.');
    console.log('👉 BotFather dan olingan tokenni Backend/.env fayliga qo\'ying.');
    console.log('Misol: TELEGRAM_BOT_TOKEN=123456789:ABCdefGhIJKlmNoPQRsTUVwxyZ');
    process.exit(0);
}

function telegramRequest(method, data = {}) {
    return new Promise((resolve, reject) => {
        const body = JSON.stringify(data);
        const options = {
            hostname: 'api.telegram.org',
            port: 443,
            path: `/bot${BOT_TOKEN}/${method}`,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(body)
            }
        };

        const req = https.request(options, (res) => {
            let resData = '';
            res.on('data', chunk => resData += chunk);
            res.on('end', () => {
                try {
                    const parsed = JSON.parse(resData);
                    resolve(parsed);
                } catch (e) {
                    resolve({ ok: false, error: resData });
                }
            });
        });

        req.on('error', reject);
        req.write(body);
        req.end();
    });
}

async function handleMessage(msg) {
    const chatId = msg.chat.id;
    const text = msg.text || '';
    const firstName = msg.from.first_name || 'Xaridor';

    if (text.startsWith('/start')) {
        const welcomeText = `Assalomu alaykum, *${firstName}*! 👋\n\n` +
            `⚡ *ChargeZone* — Telefon va gadjetlar uchun original zaryadlash aksessuarlari rasmiy do'koniga xush kelibsiz!\n\n` +
            `🔹 100% Original mahsulotlar\n` +
            `🔹 6 oylik rasmiy almashtirish kafolati\n` +
            `🔹 Toshkent bo'ylab 2 soatda Express yetkazish\n` +
            `🔹 O'zbekiston bo'ylab 24 soatda yetkazish\n\n` +
            `Quyidagi tugma orqali do'konimizni Telegram ichida to'g'ridan-to'g'ri oching:`;

        const keyboard = {
            inline_keyboard: [
                [
                    {
                        text: '🛍️ Do\'konni ochish (Mini-App)',
                        web_app: { url: WEBAPP_URL }
                    }
                ],
                [
                    { text: '📞 Operator bilan bog\'lanish', url: 'https://t.me/' },
                    { text: 'ℹ️ Biz haqimizda', callback_data: 'about' }
                ]
            ]
        };

        await telegramRequest('sendMessage', {
            chat_id: chatId,
            text: welcomeText,
            parse_mode: 'Markdown',
            reply_markup: keyboard
        });
    } else if (text.startsWith('/help') || text.startsWith('/yordam')) {
        await telegramRequest('sendMessage', {
            chat_id: chatId,
            text: `📞 *Mijozlarni qo'llab-quvvatlash:*\n\nTelefon: +998 90 123 45 67\nIsh vaqti: Har kuni 09:00 dan 21:00 gacha\nManzil: Toshkent sh., Malika savdo majmuasi`,
            parse_mode: 'Markdown'
        });
    }
}

async function handleCallbackQuery(cq) {
    const chatId = cq.message.chat.id;
    if (cq.data === 'about') {
        await telegramRequest('sendMessage', {
            chat_id: chatId,
            text: `⚡ *ChargeZone do'koni*\n\nBiz faqat sifatli va original zaryadlash moslamalari, AMOLED ekranlar va xavfsiz batareyalarni kafolat bilan yetkazib beramiz.`,
            parse_mode: 'Markdown'
        });
    }
    await telegramRequest('answerCallbackQuery', { callback_query_id: cq.id });
}

let offset = 0;
async function pollUpdates() {
    try {
        const res = await telegramRequest('getUpdates', { offset, timeout: 30 });
        if (res.ok && Array.isArray(res.result)) {
            for (const update of res.result) {
                offset = update.update_id + 1;
                if (update.message) {
                    await handleMessage(update.message);
                } else if (update.callback_query) {
                    await handleCallbackQuery(update.callback_query);
                }
            }
        }
    } catch (e) {
        // network or timeout, continue polling
    }
    setTimeout(pollUpdates, 1000);
}

console.log('🤖 ChargeZone Telegram Bot xizmati ishga tushirildi...');
pollUpdates();
