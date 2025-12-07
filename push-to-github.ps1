# سكريبت لرفع المشروع إلى GitHub يدوياً
# Script to manually push project to GitHub

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "رفع المشروع إلى GitHub" -ForegroundColor Cyan
Write-Host "Pushing project to GitHub" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# التحقق من حالة Git
Write-Host "1. التحقق من حالة Git..." -ForegroundColor Yellow
git status
Write-Host ""

# إضافة جميع الملفات
Write-Host "2. إضافة جميع الملفات..." -ForegroundColor Yellow
git add -A
Write-Host ""

# عرض الملفات المضافة
Write-Host "3. الملفات المضافة:" -ForegroundColor Yellow
git status --short
Write-Host ""

# السؤال عن رسالة الـ commit
$commitMessage = Read-Host "أدخل رسالة الـ commit (أو اضغط Enter لاستخدام الرسالة الافتراضية)"
if ([string]::IsNullOrWhiteSpace($commitMessage)) {
    $commitMessage = "Update project files - $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')"
}

Write-Host ""
Write-Host "4. إنشاء commit..." -ForegroundColor Yellow
git commit -m $commitMessage
Write-Host ""

# التحقق من الـ remote
Write-Host "5. التحقق من إعدادات الـ remote..." -ForegroundColor Yellow
git remote -v
Write-Host ""

# السؤال عن الفرع
$branch = Read-Host "أدخل اسم الفرع للرفع (افتراضي: main)"
if ([string]::IsNullOrWhiteSpace($branch)) {
    $branch = "main"
}

Write-Host ""
Write-Host "6. رفع التغييرات إلى GitHub..." -ForegroundColor Yellow
Write-Host "Branch: $branch" -ForegroundColor Green
Write-Host ""

# محاولة الرفع
git push origin $branch

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "تم الانتهاء!" -ForegroundColor Green
Write-Host "Done!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "رابط المستودع: https://github.com/ahmedalhesh/golden-touch-fabrics" -ForegroundColor Blue
