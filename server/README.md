# Golden Touch Fabrics - Backend Server

## التغييرات الأخيرة

تم استبدال `better-sqlite3` بـ `sql.js` لتجنب الحاجة إلى Visual Studio Build Tools.

تم ترقية `multer` من الإصدار 1.x إلى 2.x لإصلاح الثغرات الأمنية.

## التثبيت

```bash
npm install
```

## إنشاء مستخدم Admin

```bash
npm run create-admin
```

## التشغيل

```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

## ملاحظات

- قاعدة البيانات SQLite تُحفظ تلقائياً في `database.sqlite`
- الملفات المرفوعة تُحفظ في مجلد `uploads/`
- السيرفر يعمل على المنفذ `3001` افتراضياً
