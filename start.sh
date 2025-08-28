#!/bin/bash

# PermitPro Startup Script
# This script helps you get the application running quickly

echo "🚀 Starting PermitPro Application..."
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 16+ first."
    echo "   Visit: https://nodejs.org/"
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

echo "✅ Node.js and npm are installed"
echo ""

# Check if PostgreSQL is running (basic check)
if ! pg_isready -q; then
    echo "⚠️  PostgreSQL might not be running."
    echo "   Please ensure PostgreSQL is started and accessible."
    echo ""
fi

echo "📋 Setup Steps:"
echo "1. Backend Setup:"
echo "   - Run: chmod +x scafffold-backend.sh && ./scafffold-backend.sh"
echo "   - Navigate to server directory: cd server"
echo "   - Copy env.example to .env and configure your database"
echo "   - Run: npm install"
echo "   - Run: npx prisma migrate dev --name init"
echo "   - Start backend: npm run dev"
echo ""
echo "2. Frontend Setup:"
echo "   - In a new terminal, run: npm install"
echo "   - Start frontend: npm start"
echo ""
echo "3. Access the application:"
echo "   - Frontend: http://localhost:3000"
echo "   - Backend API: http://localhost:3001"
echo ""

echo "🔧 Quick Start Commands:"
echo ""

# Check if backend scaffolding has been run
if [ -d "server" ]; then
    echo "✅ Backend scaffolding completed"
    echo "   To start backend: cd server && npm run dev"
else
    echo "📁 Backend scaffolding needed:"
    echo "   chmod +x scafffold-backend.sh && ./scafffold-backend.sh"
fi

echo ""
echo "📱 Frontend setup:"
echo "   npm install && npm start"
echo ""

echo "📚 For detailed instructions, see README.md"
echo ""

# Check if we're in the right directory
if [ ! -f "permit_frontend.js" ]; then
    echo "⚠️  Make sure you're in the PermitPro project directory"
    echo "   This script should be run from the project root"
    exit 1
fi

echo "🎉 Setup complete! Follow the steps above to get started."
