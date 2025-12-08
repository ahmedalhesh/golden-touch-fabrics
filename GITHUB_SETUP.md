# دليل رفع المشروع على GitHub

## الخطوات المطلوبة:

### 1. إنشاء مستودع جديد على GitHub

1. اذهب إلى [GitHub](https://github.com)
2. اضغط على زر **"New"** أو **"+"** في الأعلى
3. أدخل اسم المستودع: `golden-touch-fabrics`
4. اختر **Private** أو **Public** حسب رغبتك
5. **لا** تضع علامة على "Initialize this repository with a README"
6. اضغط **"Create repository"**

### 2. تهيئة Git في المشروع (إذا لم يكن موجوداً)

```bash
cd c:\Users\ahmed\Desktop\balto\golden-touch-fabrics
git init
```

### 3. إضافة جميع الملفات

```bash
git add .
```

### 4. عمل Commit أولي

```bash
git commit -m "Initial commit: Golden Touch Fabrics project"
```

### 5. إضافة Remote Repository

```bash
git remote add origin https://github.com/ahmedalhesh/golden-touch-fabrics.git
```

### 6. رفع المشروع

```bash
git branch -M main
git push -u origin main
```

## الملفات التي تم استثناؤها من الرفع:

- `node_modules/` - الحزم المثبتة
- `.env` - متغيرات البيئة الحساسة
- `database.sqlite*` - قاعدة البيانات
- `server/uploads/` - الملفات المرفوعة
- `dist/` - ملفات البناء
- `*.log` - ملفات السجلات

## بعد الرفع:

1. ✅ تأكد من أن جميع الملفات تم رفعها بشكل صحيح
2. ✅ تحقق من أن `.env` لم يتم رفعه (يجب أن يكون في `.gitignore`)
3. ✅ تحقق من أن قاعدة البيانات لم يتم رفعها
4. ✅ أضف وصف للمشروع في صفحة GitHub
5. ✅ أضف topics/tags للمشروع (مثل: `react`, `typescript`, `express`, `sqlite`)

## إعدادات إضافية (اختياري):

### إضافة GitHub Actions للـ CI/CD:
تم إنشاء ملف `.github/workflows/ci.yml` تلقائياً

### إضافة Issue Templates:
تم إنشاء قوالب للمشاكل والاقتراحات في `.github/ISSUE_TEMPLATE/`

## نصائح مهمة:

⚠️ **لا ترفع ملفات حساسة:**
- `.env` files
- API keys
- Passwords
- Database files

⚠️ **تأكد من تحديث `.gitignore`** قبل الرفع

⚠️ **استخدم `.env.example`** لإظهار المتغيرات المطلوبة بدون القيم الحساسة
