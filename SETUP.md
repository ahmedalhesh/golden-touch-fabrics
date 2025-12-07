# إعداد المشروع

## المتطلبات
- Node.js 18+ 
- npm

## التثبيت

### 1. تثبيت Frontend Dependencies
```bash
npm install
```

### 2. تثبيت Server Dependencies
```bash
cd server
npm install
cd ..
```

## التشغيل

### تشغيل Server
```bash
cd server
npm run dev
```

### تشغيل Frontend (في terminal آخر)
```bash
npm run dev
```

## متغيرات البيئة

أنشئ ملف `.env` في المجلد الرئيسي:
```
VITE_API_URL=http://localhost:3001
```

## حساب Admin الافتراضي
- Email: `admin@example.com`
- Password: `admin123`

## قاعدة البيانات

قاعدة البيانات SQLite يتم إنشاؤها تلقائياً في `server/database.db` عند أول تشغيل للـ server.

الجداول المتوفرة:
- `users` - المستخدمون
- `user_roles` - أدوار المستخدمين
- `banners` - البنرات
- `branches` - الفروع
- `phone_numbers` - أرقام الهاتف
- `site_settings` - إعدادات الموقع

