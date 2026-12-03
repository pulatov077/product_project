#!/bin/bash
# ChargeZone 1-Click Server Deploy Script (Ubuntu 20.04 / 22.04 / 24.04)

set -e

echo "🚀 ChargeZone serverini o'rnatish boshlandi..."

# 1. Tizimni yangilash
sudo apt update && sudo apt upgrade -y

# 2. Node.js 20 va kerakli paketlarni o'rnatish
if ! command -v node &> /dev/null; then
    echo "📦 Node.js o'rnatilmoqda..."
    curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
    sudo apt install -y nodejs
fi

# 3. PM2 o'rnatish (jarayonlarni 24/7 ushlab turish uchun)
if ! command -v pm2 &> /dev/null; then
    echo "⚙️ PM2 o'rnatilmoqda..."
    sudo npm install -g pm2
fi

# 4. MongoDB o'rnatish (agar o'rnatilmagan bo'lsa)
if ! command -v mongod &> /dev/null; then
    echo "🍃 MongoDB o'rnatilmoqda..."
    sudo apt install -y gnupg curl
    curl -fsSL https://www.mongodb.org/static/pgp/server-7.0.asc | \
       sudo gpg -o /usr/share/keyrings/mongodb-server-7.0.gpg --dearmor
    echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-7.0.gpg ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | \
       sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list
    sudo apt update
    sudo apt install -y mongodb-org || sudo apt install -y mongodb
    sudo systemctl enable --now mongod || sudo systemctl enable --now mongodb
fi

# 5. Loyiha qaramliklarini o'rnatish
echo "📥 Backend paketlarini o'rnatish..."
cd Backend && npm install
cd ..

# 6. PM2 orqali ilovalarni ishga tushirish
echo "🚀 Servislarni ishga tushirish..."
pm2 start ecosystem.config.js
pm2 save
sudo env PATH=$PATH:/usr/bin pm2 startup systemd -u $USER --hp $HOME || true

echo "✅ ChargeZone serverda muvaffaqiyatli ishga tushdi!"
echo "🛒 Frontend: http://localhost:3000"
echo "⚡ Backend: http://localhost:5000"
