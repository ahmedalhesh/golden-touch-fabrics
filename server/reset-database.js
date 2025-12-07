import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, 'database.db');

try {
  if (fs.existsSync(dbPath)) {
    fs.unlinkSync(dbPath);
    console.log('✅ تم حذف قاعدة البيانات بنجاح!');
    console.log('📝 سيتم إنشاء قاعدة بيانات جديدة عند إعادة تشغيل السيرفر');
  } else {
    console.log('ℹ️  قاعدة البيانات غير موجودة');
  }
} catch (error) {
  console.error('❌ خطأ في حذف قاعدة البيانات:', error.message);
  console.log('⚠️  تأكد من إيقاف السيرفر أولاً');
}

