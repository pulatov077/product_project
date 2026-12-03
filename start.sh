#!/bin/bash
# ChargeStore Server Start Script

PROJECT_DIR="/home/muhammadxon/savdo sayt"
cd "$PROJECT_DIR" || exit 1

echo "================================================="
echo "⚡ ChargeStore Serverni ishga tushirish..."
echo "================================================="

# 1. MongoDB tekshirish
if ! systemctl is-active --quiet mongodb; then
    echo "📦 MongoDB xizmati ishga tushirilmoqda..."
    sudo systemctl start mongodb 2>/dev/null || true
fi

# 2. Eskisini to'xtatish (agar bo'lsa)
if [ -f "$PROJECT_DIR/.backend.pid" ]; then
    kill $(cat "$PROJECT_DIR/.backend.pid") 2>/dev/null || true
    rm -f "$PROJECT_DIR/.backend.pid"
fi
if [ -f "$PROJECT_DIR/.frontend.pid" ]; then
    kill $(cat "$PROJECT_DIR/.frontend.pid") 2>/dev/null || true
    rm -f "$PROJECT_DIR/.frontend.pid"
fi

# Agar portlar band bo'lsa
fuser -k 5000/tcp 2>/dev/null || true
fuser -k 3000/tcp 2>/dev/null || true
sleep 1

# 3. Backendni ishga tushirish
echo "🚀 Backend (API port: 5000) ishga tushmoqda..."
nohup node "$PROJECT_DIR/Backend/server.js" > /tmp/chargestore_backend.log 2>&1 &
BACKEND_PID=$!
echo $BACKEND_PID > "$PROJECT_DIR/.backend.pid"

# 4. Frontendni ishga tushirish
echo "🌐 Frontend (Veb-sayt port: 3000) ishga tushmoqda..."
nohup node "$PROJECT_DIR/Frontend/server.js" > /tmp/chargestore_frontend.log 2>&1 &
FRONTEND_PID=$!
echo $FRONTEND_PID > "$PROJECT_DIR/.frontend.pid"

sleep 2

# 5. Holatni tekshirish
echo "-------------------------------------------------"
if curl -s http://localhost:5000/api/status > /dev/null; then
    echo "✅ Backend API muvaffaqiyatli ishlayapti: http://localhost:5000"
else
    echo "⚠️ Backend hali yuklanmoqda... Loglar: /tmp/chargestore_backend.log"
fi

if curl -s -I http://localhost:3000 > /dev/null; then
    echo "✅ Do'kon Veb-sayti tayyor: http://localhost:3000"
    echo "✅ Admin Panel: http://localhost:3000/admin.html"
else
    echo "⚠️ Frontend hali yuklanmoqda... Loglar: /tmp/chargestore_frontend.log"
fi
echo "================================================="
