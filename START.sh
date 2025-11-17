#!/bin/bash

echo ""
echo "╔═══════════════════════════════════════════════════════════╗"
echo "║                                                           ║"
echo "║   📚  Study Material Manager                              ║"
echo "║   Starting Server...                                      ║"
echo "║                                                           ║"
echo "╚═══════════════════════════════════════════════════════════╝"
echo ""

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "⚠️  Dependencies not installed!"
    echo "📦 Installing dependencies..."
    echo ""
    npm install
    echo ""
    echo "✓ Dependencies installed!"
    echo ""
fi

echo "🚀 Starting server..."
echo ""
npm start
