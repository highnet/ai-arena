#!/bin/bash
set -e

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
LOG_DIR="$ROOT_DIR/.logs"
mkdir -p "$LOG_DIR"

echo "🚀 AI Arena — Starting Full Stack"
echo "=================================="

# 1. Kill existing processes on target ports
for port in 8080 3000 3001; do
  pid=$(lsof -ti:$port 2>/dev/null || true)
  if [ -n "$pid" ]; then
    kill -9 $pid 2>/dev/null || true
    echo "  Killed process on port $port"
  fi
done
sleep 1

# 2. Verify Ollama is running
if curl -sf http://localhost:11434/api/version > /dev/null 2>&1; then
  echo "✅ Ollama is running"
else
  echo "⚠️  Ollama not detected on :11434, starting..."
  ollama serve > "$LOG_DIR/ollama.log" 2>&1 &
  sleep 3
fi

# 3. Start Spring Boot backend
echo ""
echo "🔧 Starting Spring Boot backend (port 8080)..."
cd "$ROOT_DIR/backend/springboot-api"
nohup ./mvnw spring-boot:run > "$LOG_DIR/backend.log" 2>&1 &
BACKEND_PID=$!
echo "   PID: $BACKEND_PID → log: .logs/backend.log"

# 4. Wait for backend to be ready
echo "   Waiting for backend..."
for i in $(seq 1 30); do
  if curl -sf http://localhost:8080/api/health > /dev/null 2>&1; then
    echo "✅ Backend is UP on http://localhost:8080"
    break
  fi
  if [ $i -eq 30 ]; then
    echo "❌ Backend failed to start. Check .logs/backend.log"
    exit 1
  fi
  sleep 2
done

# 5. Start Game Frontend
echo ""
echo "🎮 Starting Game frontend (port 3000)..."
cd "$ROOT_DIR/frontend/nextjs-game"
nohup npx next dev --port 3000 > "$LOG_DIR/frontend.log" 2>&1 &
FRONTEND_PID=$!
echo "   PID: $FRONTEND_PID → log: .logs/frontend.log"

# 6. Start CMS Admin
echo ""
echo "📋 Starting CMS admin (port 3001)..."
cd "$ROOT_DIR/cms/nextjs-admin"
nohup npx next dev --port 3001 > "$LOG_DIR/cms.log" 2>&1 &
CMS_PID=$!
echo "   PID: $CMS_PID → log: .logs/cms.log"

# 7. Wait for frontends
echo ""
echo "   Waiting for frontends..."
for i in $(seq 1 20); do
  GAME_OK=$(curl -sf http://localhost:3000 > /dev/null 2>&1 && echo "1" || echo "0")
  CMS_OK=$(curl -sf http://localhost:3001 > /dev/null 2>&1 && echo "1" || echo "0")
  if [ "$GAME_OK" = "1" ] && [ "$CMS_OK" = "1" ]; then
    break
  fi
  sleep 2
done

echo ""
echo "=================================="
echo "🎉 AI Arena Full Stack Running!"
echo "=================================="
echo ""
echo "  🎮 Game Frontend:  http://localhost:3000"
echo "  📋 CMS Admin:      http://localhost:3001"
echo "  🔧 Backend API:    http://localhost:8080/api/health"
echo "  🤖 Ollama:         http://localhost:11434"
echo ""
echo "  Logs: $LOG_DIR/"
echo ""
echo "  PIDs: backend=$BACKEND_PID frontend=$FRONTEND_PID cms=$CMS_PID"
echo ""
echo "  To stop: kill $BACKEND_PID $FRONTEND_PID $CMS_PID"
