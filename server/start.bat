@echo off
chcp 65001 >nul
title Golden Touch Fabrics - Backend Server

cd /d "%~dp0"

echo.
echo ========================================
echo   Backend Server
echo ========================================
echo.

echo Installing dependencies...
call npm install
if %errorlevel% neq 0 (
    echo ❌ Failed to install dependencies
    pause
    exit /b 1
)

echo.
echo ✅ Dependencies installed
echo.

echo Creating admin user...
call npm run create-admin
if %errorlevel% neq 0 (
    echo ⚠️ Admin user might already exist
)

echo.
echo Starting server...
echo Server: http://localhost:3001
echo API: http://localhost:3001/api
echo.

call npm run dev

pause

