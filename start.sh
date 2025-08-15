#!/bin/bash

echo "🚀 Fietsweer App - Quick Start"
echo "=============================="

# Check if .env file exists
if [ ! -f "backend/.env" ]; then
    echo "⚠️  Geen .env bestand gevonden in backend/"
    echo "📝 Maak een .env bestand aan met je OpenWeather API key:"
    echo ""
    echo "OPENWEATHER_API_KEY=your_api_key_here"
    echo "FLASK_DEBUG=True"
    echo "PORT=5000"
    echo ""
    echo "💡 Kopieer env.example naar .env en vul je API key in"
    exit 1
fi

# Check if API key is set
if ! grep -q "OPENWEATHER_API_KEY=" backend/.env; then
    echo "❌ OPENWEATHER_API_KEY niet gevonden in .env bestand"
    exit 1
fi

echo "✅ Environment configuratie OK"

# Check if database exists, if not initialize it
if [ ! -f "backend/database/database.db" ]; then
    echo "🗄️  Database niet gevonden, initialiseren..."
    cd backend
    source venv/bin/activate
    python init_db.py
    cd ..
    echo ""
fi

echo ""

# Stop any existing processes
echo "🛑 Stoppen bestaande processen..."
pkill -f "python app.py" 2>/dev/null || true
pkill -f "npm start" 2>/dev/null || true
sleep 2

# Start backend
echo "🐍 Starten backend..."
cd backend
source venv/bin/activate
python app.py > ../backend.log 2>&1 &
BACKEND_PID=$!
cd ..

# Wait for backend to start
echo "⏳ Wachten op backend..."
for i in {1..30}; do
    if curl -s http://localhost:5000/api/settings > /dev/null 2>&1; then
        echo "✅ Backend gestart!"
        break
    fi
    if [ $i -eq 30 ]; then
        echo "❌ Backend start niet. Check backend.log voor details."
        exit 1
    fi
    sleep 1
done

# Start frontend
echo "⚛️  Starten frontend..."
cd frontend
npm start > ../frontend.log 2>&1 &
FRONTEND_PID=$!
cd ..

# Wait for frontend to start
echo "⏳ Wachten op frontend..."
for i in {1..30}; do
    if curl -s http://localhost:3000 > /dev/null 2>&1; then
        echo "✅ Frontend gestart!"
        break
    fi
    if [ $i -eq 30 ]; then
        echo "❌ Frontend start niet. Check frontend.log voor details."
        exit 1
    fi
    sleep 1
done

echo ""
echo "🎉 Applicatie succesvol gestart!"
echo "📱 Frontend: http://localhost:3000"
echo "🔧 Backend: http://localhost:5000"
echo ""
echo "📋 Logs:"
echo "   Backend:  tail -f backend.log"
echo "   Frontend: tail -f frontend.log"
echo ""
echo "💡 Druk Ctrl+C om te stoppen"

# Wait for user to stop
trap "echo ''; echo '🛑 Stoppen applicatie...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; echo '✅ Applicatie gestopt'; exit" INT
wait
