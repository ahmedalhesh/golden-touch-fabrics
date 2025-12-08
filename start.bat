@echo off
chcp 65001 >nul
title Golden Touch Fabrics

cd /d "%~dp0"

echo.
echo ========================================
echo   Golden Touch Fabrics
echo ========================================
echo.

echo Installing dependencies...
call npm install
if %errorlevel% neq 0 (
    echo Failed to install dependencies
    pause
    exit /b 1
)

echo.
echo Starting servers...
echo Frontend: http://localhost:8080
echo Backend: http://localhost:3001
echo.
echo Starting backend server...
start "Backend Server" cmd /k "cd server && npm install && npm run create-admin && npm run dev"
timeout /t 5 /nobreak >nul
echo.
echo Starting frontend server...
echo.

call npm run dev

pause
