import express from 'express';
import cors from 'cors';
import { Database } from './db-wrapper.js';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { readFileSync, mkdirSync } from 'fs';
import { SignJWT, jwtVerify } from 'jose';
import multer from 'multer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Setup multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let uploadPath = join(__dirname, 'uploads');
    if (file.fieldname === 'image') {
      if (req.path.includes('/banners')) {
        uploadPath = join(__dirname, 'uploads', 'banners');
      } else if (req.path.includes('/about')) {
        uploadPath = join(__dirname, 'uploads', 'about');
      } else if (req.path.includes('/gallery')) {
        uploadPath = join(__dirname, 'uploads', 'gallery');
      }
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});
const upload = multer({ storage });

// Initialize database
const dbPath = join(__dirname, 'database.sqlite');
const db = new Database(dbPath);
// Wait for database to initialize
await db._ensureInit();

// Create uploads directories
try {
  mkdirSync(join(__dirname, 'uploads'), { recursive: true });
  mkdirSync(join(__dirname, 'uploads', 'banners'), { recursive: true });
  mkdirSync(join(__dirname, 'uploads', 'about'), { recursive: true });
  mkdirSync(join(__dirname, 'uploads', 'gallery'), { recursive: true });
} catch (error) {
  // Directories might already exist
}

// Initialize database tables
function initDatabase() {
  try {
    const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='users'").get();
    if (!tables) {
      const initSql = readFileSync(join(__dirname, 'init-db.sql'), 'utf-8');
      db.exec(initSql);
      console.log('✅ Database initialized');
    } else {
      console.log('✅ Database already initialized');
    }
  } catch (error) {
    const initSql = readFileSync(join(__dirname, 'init-db.sql'), 'utf-8');
    db.exec(initSql);
    console.log('✅ Database initialized');
  }
}

initDatabase();

// Helper functions
function randomUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

async function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  try {
    const secret = new TextEncoder().encode(JWT_SECRET);
    const { payload } = await jwtVerify(token, secret);
    req.user = payload;
    next();
  } catch (error) {
    return res.status(403).json({ error: 'Invalid or expired token' });
  }
}

function authenticateAdmin(req, res, next) {
  authenticateToken(req, res, () => {
    try {
      const userRole = db.prepare('SELECT role FROM user_roles WHERE user_id = ?').get(req.user.userId);
      if (!userRole || userRole.role !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
      }
      next();
    } catch (error) {
      return res.status(500).json({ error: 'Error checking admin role' });
    }
  });
}

// Auth routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    const userId = randomUUID();
    db.prepare('INSERT INTO users (id, email, password) VALUES (?, ?, ?)').run(userId, email, password);
    db.prepare('INSERT INTO user_roles (id, user_id, role) VALUES (?, ?, ?)').run(randomUUID(), userId, 'user');

    const secret = new TextEncoder().encode(JWT_SECRET);
    const token = await new SignJWT({ userId, email })
      .setProtectedHeader({ alg: 'HS256' })
      .setExpirationTime('7d')
      .sign(secret);

    res.json({ token, user: { id: userId, email } });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!user || password !== user.password) {
      return res.status(401).json({ error: 'Invalid login credentials' });
    }

    const secret = new TextEncoder().encode(JWT_SECRET);
    const token = await new SignJWT({ userId: user.id, email: user.email })
      .setProtectedHeader({ alg: 'HS256' })
      .setExpirationTime('7d')
      .sign(secret);

    res.json({ token, user: { id: user.id, email: user.email } });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

app.get('/api/auth/me', authenticateToken, async (req, res) => {
  try {
    const user = db.prepare('SELECT id, email FROM users WHERE id = ?').get(req.user.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const role = db.prepare('SELECT role FROM user_roles WHERE user_id = ?').get(req.user.userId);
    res.json({
      user: { ...user, role: role?.role || 'user' },
      isAdmin: role?.role === 'admin',
    });
  } catch (error) {
    res.status(500).json({ error: 'Error fetching user' });
  }
});

app.get('/api/auth/has-role', authenticateToken, async (req, res) => {
  try {
    const { role } = req.query;
    const userRole = db.prepare('SELECT role FROM user_roles WHERE user_id = ?').get(req.user.userId);
    res.json({ hasRole: userRole?.role === role });
  } catch (error) {
    res.status(500).json({ error: 'Error checking role' });
  }
});

// Banners routes
app.get('/api/banners', (req, res) => {
  try {
    const { active_only } = req.query;
    let query = 'SELECT * FROM banners';
    if (active_only === 'true') query += ' WHERE is_active = 1';
    query += ' ORDER BY display_order';
    const banners = db.prepare(query).all();
    res.json(banners);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching banners' });
  }
});

app.post('/api/banners', authenticateAdmin, upload.single('image'), (req, res) => {
  try {
    const { title, description, link_url } = req.body;
    const imageFile = req.file;
    if (!imageFile) {
      return res.status(400).json({ error: 'Image file is required' });
    }

    const imageUrl = `/uploads/banners/${imageFile.filename}`;
    const count = db.prepare('SELECT COUNT(*) as count FROM banners').get();
    const id = randomUUID();

    db.prepare('INSERT INTO banners (id, image_url, title, description, link_url, display_order) VALUES (?, ?, ?, ?, ?, ?)')
      .run(id, imageUrl, title || null, description || null, link_url || null, count?.count || 0);

    const banner = db.prepare('SELECT * FROM banners WHERE id = ?').get(id);
    res.status(201).json(banner);
  } catch (error) {
    res.status(500).json({ error: 'Error creating banner' });
  }
});

app.put('/api/banners/:id', authenticateAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, link_url } = req.body;
    db.prepare('UPDATE banners SET title = ?, description = ?, link_url = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
      .run(title || null, description || null, link_url || null, id);
    const banner = db.prepare('SELECT * FROM banners WHERE id = ?').get(id);
    res.json(banner);
  } catch (error) {
    res.status(500).json({ error: 'Error updating banner' });
  }
});

app.delete('/api/banners/:id', authenticateAdmin, (req, res) => {
  try {
    const { id } = req.params;
    db.prepare('DELETE FROM banners WHERE id = ?').run(id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Error deleting banner' });
  }
});

// Branches routes
app.get('/api/branches', (req, res) => {
  try {
    const { active_only } = req.query;
    let query = 'SELECT * FROM branches';
    if (active_only === 'true') query += ' WHERE is_active = 1';
    query += ' ORDER BY display_order';
    res.json(db.prepare(query).all());
  } catch (error) {
    res.status(500).json({ error: 'Error fetching branches' });
  }
});

app.post('/api/branches', authenticateAdmin, (req, res) => {
  try {
    const { city, address, map_url } = req.body;
    if (!city || !address) {
      return res.status(400).json({ error: 'City and address are required' });
    }
    const id = randomUUID();
    const count = db.prepare('SELECT COUNT(*) as count FROM branches').get();
    db.prepare('INSERT INTO branches (id, city, address, map_url, display_order) VALUES (?, ?, ?, ?, ?)')
      .run(id, city, address, map_url || null, count?.count || 0);
    const branch = db.prepare('SELECT * FROM branches WHERE id = ?').get(id);
    res.status(201).json(branch);
  } catch (error) {
    res.status(500).json({ error: 'Error creating branch' });
  }
});

app.put('/api/branches/:id', authenticateAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const { city, address, map_url } = req.body;
    if (!city || !address) {
      return res.status(400).json({ error: 'City and address are required' });
    }
    db.prepare('UPDATE branches SET city = ?, address = ?, map_url = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
      .run(city, address, map_url || null, id);
    const branch = db.prepare('SELECT * FROM branches WHERE id = ?').get(id);
    res.json(branch);
  } catch (error) {
    res.status(500).json({ error: 'Error updating branch' });
  }
});

app.delete('/api/branches/:id', authenticateAdmin, (req, res) => {
  try {
    const { id } = req.params;
    db.prepare('DELETE FROM branches WHERE id = ?').run(id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Error deleting branch' });
  }
});

// Phone numbers routes
app.get('/api/phone-numbers', (req, res) => {
  try {
    const { active_only } = req.query;
    let query = 'SELECT * FROM phone_numbers';
    if (active_only === 'true') query += ' WHERE is_active = 1';
    query += ' ORDER BY display_order';
    res.json(db.prepare(query).all());
  } catch (error) {
    res.status(500).json({ error: 'Error fetching phone numbers' });
  }
});

app.post('/api/phone-numbers', authenticateAdmin, (req, res) => {
  try {
    const { phone_number, label } = req.body;
    if (!phone_number) {
      return res.status(400).json({ error: 'Phone number is required' });
    }
    const id = randomUUID();
    const count = db.prepare('SELECT COUNT(*) as count FROM phone_numbers').get();
    db.prepare('INSERT INTO phone_numbers (id, phone_number, label, display_order) VALUES (?, ?, ?, ?)')
      .run(id, phone_number, label || null, count?.count || 0);
    const phone = db.prepare('SELECT * FROM phone_numbers WHERE id = ?').get(id);
    res.status(201).json(phone);
  } catch (error) {
    res.status(500).json({ error: 'Error creating phone number' });
  }
});

app.put('/api/phone-numbers/:id', authenticateAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const { phone_number, label } = req.body;
    if (!phone_number) {
      return res.status(400).json({ error: 'Phone number is required' });
    }
    db.prepare('UPDATE phone_numbers SET phone_number = ?, label = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
      .run(phone_number, label || null, id);
    const phone = db.prepare('SELECT * FROM phone_numbers WHERE id = ?').get(id);
    res.json(phone);
  } catch (error) {
    res.status(500).json({ error: 'Error updating phone number' });
  }
});

app.delete('/api/phone-numbers/:id', authenticateAdmin, (req, res) => {
  try {
    const { id } = req.params;
    db.prepare('DELETE FROM phone_numbers WHERE id = ?').run(id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Error deleting phone number' });
  }
});

// Site settings routes
app.get('/api/site-settings', (req, res) => {
  try {
    const settings = db.prepare('SELECT key, value FROM site_settings').all();
    const settingsObj = {};
    settings.forEach(s => {
      settingsObj[s.key] = s.value || '';
    });
    res.json(settingsObj);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching site settings' });
  }
});

app.get('/api/site-settings/:key', (req, res) => {
  try {
    const { key } = req.params;
    const setting = db.prepare('SELECT key, value FROM site_settings WHERE key = ?').get(key);
    if (!setting) {
      return res.status(404).json({ error: 'Setting not found' });
    }
    res.json({ key: setting.key, value: setting.value });
  } catch (error) {
    res.status(500).json({ error: 'Error fetching site setting' });
  }
});

app.put('/api/site-settings', authenticateAdmin, (req, res) => {
  try {
    const settings = req.body;
    for (const [key, value] of Object.entries(settings)) {
      const existing = db.prepare('SELECT id FROM site_settings WHERE key = ?').get(key);
      if (existing) {
        db.prepare('UPDATE site_settings SET value = ?, updated_at = CURRENT_TIMESTAMP WHERE key = ?')
          .run(value || '', key);
      } else {
        db.prepare('INSERT INTO site_settings (id, key, value) VALUES (?, ?, ?)')
          .run(randomUUID(), key, value || '');
      }
    }
    const updatedSettings = db.prepare('SELECT key, value FROM site_settings').all();
    const settingsObj = {};
    updatedSettings.forEach(s => {
      settingsObj[s.key] = s.value || '';
    });
    res.json(settingsObj);
  } catch (error) {
    res.status(500).json({ error: 'Error updating site settings' });
  }
});

// About sections routes
app.get('/api/about-sections', (req, res) => {
  try {
    const { active_only } = req.query;
    let query = 'SELECT * FROM about_sections';
    if (active_only === 'true') query += ' WHERE is_active = 1';
    query += ' ORDER BY display_order';
    res.json(db.prepare(query).all());
  } catch (error) {
    res.status(500).json({ error: 'Error fetching about sections' });
  }
});

app.post('/api/about-sections', authenticateAdmin, upload.single('image'), (req, res) => {
  try {
    const { title, content } = req.body;
    if (!content) {
      return res.status(400).json({ error: 'Content is required' });
    }
    const id = randomUUID();
    const count = db.prepare('SELECT COUNT(*) as count FROM about_sections').get();
    const imageUrl = req.file ? `/uploads/about/${req.file.filename}` : null;
    db.prepare('INSERT INTO about_sections (id, title, content, image_url, display_order) VALUES (?, ?, ?, ?, ?)')
      .run(id, title || null, content, imageUrl, count?.count || 0);
    const section = db.prepare('SELECT * FROM about_sections WHERE id = ?').get(id);
    res.status(201).json(section);
  } catch (error) {
    res.status(500).json({ error: 'Error creating about section' });
  }
});

app.put('/api/about-sections/:id', authenticateAdmin, upload.single('image'), (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, is_active } = req.body;
    if (!content) {
      return res.status(400).json({ error: 'Content is required' });
    }
    if (req.file) {
      const imageUrl = `/uploads/about/${req.file.filename}`;
      db.prepare('UPDATE about_sections SET title = ?, content = ?, image_url = ?, is_active = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
        .run(title || null, content, imageUrl, is_active === 'true' ? 1 : 0, id);
    } else {
      db.prepare('UPDATE about_sections SET title = ?, content = ?, is_active = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
        .run(title || null, content, is_active === 'true' ? 1 : 0, id);
    }
    const section = db.prepare('SELECT * FROM about_sections WHERE id = ?').get(id);
    res.json(section);
  } catch (error) {
    res.status(500).json({ error: 'Error updating about section' });
  }
});

app.delete('/api/about-sections/:id', authenticateAdmin, (req, res) => {
  try {
    const { id } = req.params;
    db.prepare('DELETE FROM about_sections WHERE id = ?').run(id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Error deleting about section' });
  }
});

// Gallery images routes
app.get('/api/gallery/images', (req, res) => {
  try {
    const { active_only } = req.query;
    let query = 'SELECT * FROM gallery_images';
    if (active_only === 'true') query += ' WHERE is_active = 1';
    query += ' ORDER BY display_order';
    res.json(db.prepare(query).all());
  } catch (error) {
    res.status(500).json({ error: 'Error fetching gallery images' });
  }
});

app.post('/api/gallery/images', authenticateAdmin, upload.single('image'), (req, res) => {
  try {
    const { title, description } = req.body;
    const imageFile = req.file;
    if (!imageFile) {
      return res.status(400).json({ error: 'Image file is required' });
    }
    const id = randomUUID();
    const count = db.prepare('SELECT COUNT(*) as count FROM gallery_images').get();
    const imageUrl = `/uploads/gallery/${imageFile.filename}`;
    db.prepare('INSERT INTO gallery_images (id, title, description, image_url, display_order) VALUES (?, ?, ?, ?, ?)')
      .run(id, title || null, description || null, imageUrl, count?.count || 0);
    const image = db.prepare('SELECT * FROM gallery_images WHERE id = ?').get(id);
    res.status(201).json(image);
  } catch (error) {
    res.status(500).json({ error: 'Error creating gallery image' });
  }
});

app.put('/api/gallery/images/:id', authenticateAdmin, upload.single('image'), (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, is_active } = req.body;
    if (req.file) {
      const imageUrl = `/uploads/gallery/${req.file.filename}`;
      db.prepare('UPDATE gallery_images SET title = ?, description = ?, image_url = ?, is_active = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
        .run(title || null, description || null, imageUrl, is_active === 'true' ? 1 : 0, id);
    } else {
      db.prepare('UPDATE gallery_images SET title = ?, description = ?, is_active = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
        .run(title || null, description || null, is_active === 'true' ? 1 : 0, id);
    }
    const image = db.prepare('SELECT * FROM gallery_images WHERE id = ?').get(id);
    res.json(image);
  } catch (error) {
    res.status(500).json({ error: 'Error updating gallery image' });
  }
});

app.delete('/api/gallery/images/:id', authenticateAdmin, (req, res) => {
  try {
    const { id } = req.params;
    db.prepare('DELETE FROM gallery_images WHERE id = ?').run(id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Error deleting gallery image' });
  }
});

// Inquiries routes
app.get('/api/inquiries', authenticateAdmin, (req, res) => {
  try {
    const { status } = req.query;
    let query = 'SELECT * FROM inquiries';
    if (status) query += ' WHERE status = ?';
    query += ' ORDER BY created_at DESC';
    const inquiries = status ? db.prepare(query).all(status) : db.prepare(query).all();
    res.json(inquiries);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching inquiries' });
  }
});

app.get('/api/inquiries/:id', authenticateAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const inquiry = db.prepare('SELECT * FROM inquiries WHERE id = ?').get(id);
    if (!inquiry) {
      return res.status(404).json({ error: 'Inquiry not found' });
    }
    res.json(inquiry);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching inquiry' });
  }
});

app.post('/api/inquiries', (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Name, email, and message are required' });
    }
    const id = randomUUID();
    db.prepare('INSERT INTO inquiries (id, name, email, phone, subject, message) VALUES (?, ?, ?, ?, ?, ?)')
      .run(id, name, email, phone || null, subject || null, message);
    const inquiry = db.prepare('SELECT * FROM inquiries WHERE id = ?').get(id);
    res.status(201).json(inquiry);
  } catch (error) {
    res.status(500).json({ error: 'Error creating inquiry' });
  }
});

app.put('/api/inquiries/:id', authenticateAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;
    db.prepare('UPDATE inquiries SET status = ?, notes = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
      .run(status || 'pending', notes || null, id);
    const inquiry = db.prepare('SELECT * FROM inquiries WHERE id = ?').get(id);
    res.json(inquiry);
  } catch (error) {
    res.status(500).json({ error: 'Error updating inquiry' });
  }
});

app.delete('/api/inquiries/:id', authenticateAdmin, (req, res) => {
  try {
    const { id } = req.params;
    db.prepare('DELETE FROM inquiries WHERE id = ?').run(id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Error deleting inquiry' });
  }
});

// Users routes
app.get('/api/users', authenticateAdmin, (req, res) => {
  try {
    const users = db.prepare('SELECT u.id, u.email, u.created_at, ur.role FROM users u LEFT JOIN user_roles ur ON u.id = ur.user_id').all();
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching users' });
  }
});

app.post('/api/users', authenticateAdmin, (req, res) => {
  try {
    const { email, password, role } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }
    const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existingUser) {
      return res.status(400).json({ error: 'Email already exists' });
    }
    const userId = randomUUID();
    db.prepare('INSERT INTO users (id, email, password) VALUES (?, ?, ?)').run(userId, email, password);
    db.prepare('INSERT INTO user_roles (id, user_id, role) VALUES (?, ?, ?)').run(randomUUID(), userId, role || 'user');
    const user = db.prepare('SELECT u.id, u.email, u.created_at, ur.role FROM users u LEFT JOIN user_roles ur ON u.id = ur.user_id WHERE u.id = ?').get(userId);
    res.status(201).json(user);
  } catch (error) {
    res.status(500).json({ error: 'Error creating user' });
  }
});

app.put('/api/users/:id', authenticateAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const { email, password, role } = req.body;
    if (email) db.prepare('UPDATE users SET email = ? WHERE id = ?').run(email, id);
    if (password) db.prepare('UPDATE users SET password = ? WHERE id = ?').run(password, id);
    if (role) {
      const existingRole = db.prepare('SELECT id FROM user_roles WHERE user_id = ?').get(id);
      if (existingRole) {
        db.prepare('UPDATE user_roles SET role = ? WHERE user_id = ?').run(role, id);
      } else {
        db.prepare('INSERT INTO user_roles (id, user_id, role) VALUES (?, ?, ?)').run(randomUUID(), id, role);
      }
    }
    const user = db.prepare('SELECT u.id, u.email, u.created_at, ur.role FROM users u LEFT JOIN user_roles ur ON u.id = ur.user_id WHERE u.id = ?').get(id);
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: 'Error updating user' });
  }
});

app.delete('/api/users/:id', authenticateAdmin, (req, res) => {
  try {
    const { id } = req.params;
    db.prepare('DELETE FROM user_roles WHERE user_id = ?').run(id);
    db.prepare('DELETE FROM users WHERE id = ?').run(id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Error deleting user' });
  }
});

// Serve uploaded files
app.use('/uploads', express.static(join(__dirname, 'uploads')));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📡 API available at http://localhost:${PORT}/api`);
  console.log(`\n💡 To create admin user, run: npm run create-admin`);
});
