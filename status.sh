#!/bin/bash
# ChargeStore Server Status Checker

echo "=========================================="
echo "📊 ChargeStore Server Holati:"
echo "=========================================="

# MongoDB
if systemctl is-active --quiet mongodb; then
    echo "🟢 MongoDB: Faol (ishlayapti)"
else
    echo "🔴 MongoDB: O'chiq!"
fi

# Backend 5000
BACKEND_CHECK=$(curl -s -m 2 http://localhost:5000/api/status 2>/dev/null)
if [[ $BACKEND_CHECK == *"ChargeStore API"* ]]; then
    echo "🟢 Backend (Port 5000): Faol ishlayapti"
else
    echo "🔴 Backend (Port 5000): Javob bermayapti"
fi

# Frontend 3000
FRONTEND_CHECK=$(curl -s -m 2 -I http://localhost:3000 2>/dev/null | head -n 1)
if [[ $FRONTEND_CHECK == *"200"* ]]; then
    echo "🟢 Frontend (Port 3000): Faol ishlayapti"
    echo "   🔗 Do'kon: http://localhost:3000"
    echo "   🔗 Admin:  http://localhost:3000/admin.html"
else
    echo "🔴 Frontend (Port 3000): O'chiq"
fi
echo "=========================================="
