@echo off
title Study Material Manager - Server
color 0A

echo.
echo ╔═══════════════════════════════════════════════════════════╗
echo ║                                                           ║
echo ║   📚  Study Material Manager                              ║
echo ║   Starting Server...                                      ║
echo ║                                                           ║
echo ╚═══════════════════════════════════════════════════════════╝
echo.

REM Check if node_modules exists
if not exist node_modules (
    echo ⚠️  Dependencies not installed!
    echo 📦 Installing dependencies...
    echo.
    call npm install
    echo.
    echo ✓ Dependencies installed!
    echo.
)

echo 🚀 Starting server...
echo.
call npm start

pause
