@echo off
chcp 65001 >nul
title GitHub Upload Check

echo.
echo ========================================
echo   فحص المشروع قبل الرفع على GitHub
echo ========================================
echo.

cd /d "%~dp0"

echo [1/6] فحص Git...
if exist .git (
    echo ✅ Git initialized
    git status --short 2>nul || echo ⚠️ Git not fully configured
) else (
    echo ⚠️ Git not initialized - Run: git init
)

echo.
echo [2/6] فحص الملفات الحساسة...
if exist .env (
    echo ⚠️ .env file exists - Should be in .gitignore
) else (
    echo ✅ .env file not found
)

if exist server\database.sqlite (
    echo ⚠️ database.sqlite exists - Should be in .gitignore
) else (
    echo ✅ database.sqlite not found
)

if exist server\uploads (
    echo ⚠️ server\uploads exists - Should be in .gitignore
) else (
    echo ✅ server\uploads not found
)

echo.
echo [3/6] فحص .gitignore...
if exist .gitignore (
    echo ✅ .gitignore exists
    findstr /C:".env" .gitignore >nul && echo ✅ .env in .gitignore || echo ❌ .env NOT in .gitignore
    findstr /C:"*.sqlite" .gitignore >nul && echo ✅ *.sqlite in .gitignore || echo ❌ *.sqlite NOT in .gitignore
    findstr /C:"node_modules" .gitignore >nul && echo ✅ node_modules in .gitignore || echo ❌ node_modules NOT in .gitignore
) else (
    echo ❌ .gitignore NOT found
)

echo.
echo [4/6] فحص الملفات المهمة...
if exist README.md (echo ✅ README.md) else (echo ❌ README.md missing)
if exist package.json (echo ✅ package.json) else (echo ❌ package.json missing)
if exist server\package.json (echo ✅ server\package.json) else (echo ❌ server\package.json missing)
if exist LICENSE (echo ✅ LICENSE) else (echo ❌ LICENSE missing)
if exist .github\workflows\ci.yml (echo ✅ GitHub Actions) else (echo ❌ GitHub Actions missing)

echo.
echo [5/6] فحص Remote Repository...
git remote -v 2>nul | findstr "ahmedalhesh" >nul && (
    echo ✅ Remote configured
    git remote -v
) || (
    echo ⚠️ Remote not configured
    echo    Run: git remote add origin https://github.com/ahmedalhesh/golden-touch-fabrics.git
)

echo.
echo [6/6] فحص الملفات الجاهزة للرفع...
if exist .git (
    echo.
    echo Files ready to commit:
    git status --short 2>nul | findstr /V "^A" | findstr /V "^D" | findstr /V "^M" || echo No changes detected
)

echo.
echo ========================================
echo   ملخص الفحص
echo ========================================
echo.
echo ✅ المشروع جاهز للرفع إذا:
echo    1. جميع الملفات الحساسة في .gitignore
echo    2. Git initialized
echo    3. Remote configured
echo.
echo 📋 الخطوات التالية:
echo    1. git add .
echo    2. git commit -m "Initial commit"
echo    3. git push -u origin main
echo.
pause
