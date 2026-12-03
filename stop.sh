#!/bin/bash
# ChargeStore Server Stop Script

PROJECT_DIR="/home/muhammadxon/savdo sayt"
cd "$PROJECT_DIR" || exit 1

echo "🛑 ChargeStore serverlarini to'xtatish..."

if [ -f "$PROJECT_DIR/.backend.pid" ]; then
    kill $(cat "$PROJECT_DIR/.backend.pid") 2>/dev/null || true
    rm -f "$PROJECT_DIR/.backend.pid"
fi

if [ -f "$PROJECT_DIR/.frontend.pid" ]; then
    kill $(cat "$PROJECT_DIR/.frontend.pid") 2>/dev/null || true
    rm -f "$PROJECT_DIR/.frontend.pid"
fi

fuser -k 5000/tcp 2>/dev/null || true
fuser -k 3000/tcp 2>/dev/null || true

echo "✅ ChargeStore serverlari to'xtatildi."
