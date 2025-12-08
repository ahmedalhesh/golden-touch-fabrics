import { Database } from './db-wrapper.js';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const db = new Database(join(__dirname, 'database.sqlite'));
await db._ensureInit();

function randomUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

const adminEmail = 'admin@goldentouch.com';
const adminPassword = 'admin123';

try {
  // Check if admin already exists
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(adminEmail);
  
  if (existing) {
    console.log('✅ Admin user already exists');
    db.close();
    process.exit(0);
  }

  // Create admin user
  const userId = randomUUID();
  db.prepare('INSERT INTO users (id, email, password) VALUES (?, ?, ?)').run(userId, adminEmail, adminPassword);
  db.prepare('INSERT INTO user_roles (id, user_id, role) VALUES (?, ?, ?)').run(randomUUID(), userId, 'admin');
  
  console.log('✅ Admin user created successfully!');
  console.log(`   Email: ${adminEmail}`);
  console.log(`   Password: ${adminPassword}`);
  db.close();
} catch (error) {
  console.error('❌ Error creating admin user:', error);
  db.close();
  process.exit(1);
}
