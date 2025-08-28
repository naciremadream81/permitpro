#!/bin/bash

# PermitPro Development Startup Script
# This script starts both the backend and frontend in development mode

echo "🚀 Starting PermitPro Development Environment..."
echo ""

# Check if we're in the right directory
if [ ! -f "permit_frontend.js" ]; then
    echo "❌ Error: This script must be run from the PermitPro project root"
    exit 1
fi

# Function to cleanup background processes on exit
cleanup() {
    echo ""
    echo "🛑 Shutting down development servers..."
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
    exit 0
}

# Set up signal handlers
trap cleanup SIGINT SIGTERM

# Start backend server
echo "🔧 Starting backend server..."
cd server
if [ ! -f ".env" ]; then
    echo "❌ Error: Backend .env file not found. Please run the backend setup first."
    echo "   Run: chmod +x scafffold-backend.sh && ./scafffold-backend.sh"
    exit 1
fi

# Check if database is ready
echo "📊 Checking database connection..."
if ! npx prisma db push --accept-data-loss > /dev/null 2>&1; then
    echo "⚠️  Database connection failed. Please ensure PostgreSQL is running."
    echo "   You may need to run: npx prisma migrate dev --name init"
fi

echo "🚀 Starting backend on http://localhost:3001"
npm run dev &
BACKEND_PID=$!
cd ..

# Wait a moment for backend to start
sleep 3

# Start frontend
echo "🎨 Starting frontend..."
echo "🚀 Frontend will be available at http://localhost:3000"
npm start &
FRONTEND_PID=$!

echo ""
echo "✅ Development environment started!"
echo "   Backend: http://localhost:3001"
echo "   Frontend: http://localhost:3000"
echo ""
echo "Press Ctrl+C to stop both servers"

# Wait for both processes
wait
