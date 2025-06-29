#!/bin/bash

# PDF Intelligence Hub - Development Server Starter
# Double-click this file to start the application

echo "🚀 Starting PDF Intelligence Hub..."
echo "📍 Location: $(pwd)"
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    echo "📥 Download from: https://nodejs.org/"
    read -p "Press any key to exit..."
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    read -p "Press any key to exit..."
    exit 1
fi

# Navigate to the project directory
cd "$(dirname "$0")"

echo "📦 Checking dependencies..."

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "📥 Installing dependencies (this may take a moment)..."
    npm install
    if [ $? -ne 0 ]; then
        echo "❌ Failed to install dependencies"
        read -p "Press any key to exit..."
        exit 1
    fi
fi

echo ""
echo "✅ Dependencies ready!"
echo "🌟 Starting PDF Intelligence Hub development server..."
echo ""
echo "📱 The application will open in your browser at:"
echo "   🔗 http://localhost:3000"
echo ""
echo "⚠️  Keep this terminal window open while using the app"
echo "🛑 Press Ctrl+C to stop the server"
echo ""

# Open browser automatically (macOS)
sleep 3 && open http://localhost:3000 &

# Start the development server
npm run dev

# Keep terminal open if server stops
echo ""
echo "🛑 Server stopped."
read -p "Press any key to exit..."