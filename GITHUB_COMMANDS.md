# أوامر Git للرفع على GitHub

## الأوامر الجاهزة للتنفيذ:

```bash
# الانتقال إلى مجلد المشروع
cd c:\Users\ahmed\Desktop\balto\golden-touch-fabrics

# تهيئة Git (إذا لم يكن موجوداً)
git init

# إضافة جميع الملفات
git add .

# عمل Commit أولي
git commit -m "Initial commit: Golden Touch Fabrics project"

# إضافة Remote Repository
git remote add origin https://github.com/ahmedalhesh/golden-touch-fabrics.git

# رفع المشروع
git branch -M main
git push -u origin main
```

## إذا كان المستودع موجوداً بالفعل:

```bash
# التحقق من حالة Git
git status

# إضافة الملفات الجديدة
git add .

# عمل Commit
git commit -m "Update: Project ready for GitHub"

# رفع التغييرات
git push origin main
```

## إذا واجهت مشكلة في الرفع:

```bash
# سحب التغييرات من GitHub أولاً
git pull origin main --allow-unrelated-histories

# ثم رفع التغييرات
git push origin main
```

## للتحقق من أن كل شيء تم بشكل صحيح:

```bash
# عرض Remote repositories
git remote -v

# عرض آخر commits
git log --oneline -5
```
