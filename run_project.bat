@echo off
title Triumph Scrambler 400 X - Web Launcher
echo ==============================================================
echo       Triumph Scrambler 400 X Cinematic Landing Page
echo ==============================================================
echo.
echo [1/2] Installing package dependencies...
echo.
call npm install
if %errorlevel% neq 0 (
    echo.
    echo [ERROR] npm install failed.
    echo Please make sure Node.js is installed on your computer.
    echo Download link: https://nodejs.org/
    echo.
    pause
    exit /b %errorlevel%
)

echo.
echo [2/2] Launching local development server on http://localhost:3000 ...
echo.
start http://localhost:3000
call npm run dev
pause
