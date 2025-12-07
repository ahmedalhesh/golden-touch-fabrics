# تعليمات رفع المشروع إلى GitHub يدوياً

## الطريقة الأولى: استخدام السكريبت

قم بتشغيل السكريبت التالي في PowerShell:

```powershell
cd c:\Users\ahmed\Desktop\balto\golden-touch-fabrics
.\push-to-github.ps1
```

## الطريقة الثانية: الأوامر اليدوية

### الخطوة 1: الانتقال إلى مجلد المشروع
```powershell
cd c:\Users\ahmed\Desktop\balto\golden-touch-fabrics
```

### الخطوة 2: التحقق من حالة Git
```powershell
git status
```

### الخطوة 3: إضافة جميع الملفات
```powershell
git add -A
```

أو لإضافة ملفات محددة:
```powershell
git add ملف1.tsx ملف2.tsx
```

### الخطوة 4: إنشاء commit
```powershell
git commit -m "رسالة وصف التغييرات"
```

مثال:
```powershell
git commit -m "تحديث ملفات المشروع"
```

### الخطوة 5: التحقق من الـ remote
```powershell
git remote -v
```

يجب أن يظهر:
```
origin  https://github.com/ahmedalhesh/golden-touch-fabrics.git (fetch)
origin  https://github.com/ahmedalhesh/golden-touch-fabrics.git (push)
```

### الخطوة 6: رفع التغييرات
```powershell
git push origin main
```

أو إذا كان اسم الفرع مختلف:
```powershell
git push origin master
```

## حل مشاكل المصادقة

إذا طُلب منك اسم المستخدم وكلمة المرور:

1. **اسم المستخدم**: `ahmedalhesh`
2. **كلمة المرور**: استخدم Personal Access Token من GitHub

### إنشاء Personal Access Token:

1. اذهب إلى: https://github.com/settings/tokens
2. اضغط على "Generate new token" → "Generate new token (classic)"
3. اختر الصلاحيات: `repo` (للوصول الكامل للمستودعات)
4. انسخ الـ Token واستخدمه ككلمة مرور

## الأوامر السريعة (نسخ ولصق)

```powershell
cd c:\Users\ahmed\Desktop\balto\golden-touch-fabrics
git add -A
git commit -m "Update project files"
git push origin main
```

## رابط المستودع

https://github.com/ahmedalhesh/golden-touch-fabrics
