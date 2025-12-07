import express from 'express';
import cors from 'cors';
import sqlite3 from 'sqlite3';
import { promisify } from 'util';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import crypto from 'crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Initialize SQLite database
const dbPath = path.join(__dirname, 'database.db');
const db = new sqlite3.Database(dbPath);

// Promisify database methods
const dbRun = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) reject(err);
      else resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
};

const dbGet = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

const dbAll = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

const dbExec = (sql) => {
  return new Promise((resolve, reject) => {
    db.exec(sql, (err) => {
      if (err) reject(err);
      else resolve();
    });
  });
};

// Function to generate map image URL from Google Maps link
function generateMapImageUrl(mapUrl) {
  if (!mapUrl) return null;
  
  try {
    // Handle URLs that might not have protocol
    let urlString = mapUrl.trim();
    if (!urlString.startsWith('http://') && !urlString.startsWith('https://')) {
      urlString = 'https://' + urlString;
    }
    
    const url = new URL(urlString);
    
    // Handle short URLs (maps.app.goo.gl) - these need to be resolved first
    // For now, we'll return null and let the frontend handle it
    if (url.hostname.includes('maps.app.goo.gl') || url.hostname.includes('goo.gl')) {
      // Short URLs require resolving to get coordinates
      // Return null - the frontend can show a placeholder or link
      return null;
    }
    
    // Extract coordinates from various Google Maps URL formats
    let lat = null;
    let lng = null;
    let zoom = 15; // Default zoom
    
    // Format: /maps/place/.../@lat,lng,zoom
    const placeMatch = url.pathname.match(/\/maps\/place\/[^/]+\/@(-?\d+\.?\d*),(-?\d+\.?\d*)(?:,(-?\d+\.?\d*))?/);
    if (placeMatch) {
      lat = placeMatch[1];
      lng = placeMatch[2];
      if (placeMatch[3]) zoom = parseInt(placeMatch[3]) || 15;
    }
    
    // Format: /maps/@lat,lng,zoom
    const coordMatch = url.pathname.match(/\/maps\/@(-?\d+\.?\d*),(-?\d+\.?\d*)(?:,(-?\d+\.?\d*))?/);
    if (coordMatch) {
      lat = coordMatch[1];
      lng = coordMatch[2];
      if (coordMatch[3]) zoom = parseInt(coordMatch[3]) || 15;
    }
    
    // Format: ?q=lat,lng or ?ll=lat,lng
    const qParam = url.searchParams.get('q');
    if (qParam && !lat) {
      const qCoords = qParam.match(/(-?\d+\.?\d*),(-?\d+\.?\d*)/);
      if (qCoords) {
        lat = qCoords[1];
        lng = qCoords[2];
      }
    }
    
    const llParam = url.searchParams.get('ll');
    if (llParam && !lat) {
      const llCoords = llParam.split(',');
      if (llCoords.length === 2) {
        lat = llCoords[0].trim();
        lng = llCoords[1].trim();
      }
    }
    
    // Generate static map image URL using Google Maps Static API
    if (lat && lng) {
      // Validate coordinates
      const latNum = parseFloat(lat);
      const lngNum = parseFloat(lng);
      
      if (isNaN(latNum) || isNaN(lngNum)) {
        return null;
      }
      
      if (latNum < -90 || latNum > 90 || lngNum < -180 || lngNum > 180) {
        return null;
      }
      
      // Use Google Maps Static API
      // Note: This works without API key but has usage limits
      // For production, consider using an API key
      const size = '600x300';
      const markerColor = 'red';
      const language = 'ar';
      
      return `https://maps.googleapis.com/maps/api/staticmap?center=${lat},${lng}&zoom=${zoom}&size=${size}&markers=color:${markerColor}|${lat},${lng}&language=${language}`;
    }
    
    // If we can't extract coordinates, return null
    return null;
  } catch (error) {
    console.error('Error generating map image URL:', error);
    return null;
  }
}

// Enable foreign keys
db.run('PRAGMA foreign_keys = ON');

// Initialize database tables
async function initDatabase() {
  // Users table
  await dbExec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // User roles table
  await dbExec(`
    CREATE TABLE IF NOT EXISTS user_roles (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('admin', 'moderator', 'user')),
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  // Banners table
  await dbExec(`
    CREATE TABLE IF NOT EXISTS banners (
      id TEXT PRIMARY KEY,
      image_url TEXT NOT NULL,
      title TEXT,
      description TEXT,
      display_order INTEGER DEFAULT 0,
      is_active INTEGER DEFAULT 1,
      link_url TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Branches table
  await dbExec(`
    CREATE TABLE IF NOT EXISTS branches (
      id TEXT PRIMARY KEY,
      city TEXT NOT NULL,
      address TEXT NOT NULL,
      map_url TEXT,
      map_image_url TEXT,
      display_order INTEGER DEFAULT 0,
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);
  
  // Add map_image_url column if it doesn't exist (for existing databases)
  try {
    await dbExec(`ALTER TABLE branches ADD COLUMN map_image_url TEXT`);
  } catch (error) {
    // Column already exists, ignore error
  }

  // Phone numbers table
  await dbExec(`
    CREATE TABLE IF NOT EXISTS phone_numbers (
      id TEXT PRIMARY KEY,
      phone_number TEXT NOT NULL,
      label TEXT,
      display_order INTEGER DEFAULT 0,
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Site settings table
  await dbExec(`
    CREATE TABLE IF NOT EXISTS site_settings (
      id TEXT PRIMARY KEY,
      key TEXT UNIQUE NOT NULL,
      value TEXT,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // About sections table
  await dbExec(`
    CREATE TABLE IF NOT EXISTS about_sections (
      id TEXT PRIMARY KEY,
      title TEXT,
      content TEXT NOT NULL,
      image_url TEXT,
      display_order INTEGER DEFAULT 0,
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Gallery images table
  await dbExec(`
    CREATE TABLE IF NOT EXISTS gallery_images (
      id TEXT PRIMARY KEY,
      title TEXT,
      description TEXT,
      image_url TEXT NOT NULL,
      display_order INTEGER DEFAULT 0,
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Inquiries/Orders table
  await dbExec(`
    CREATE TABLE IF NOT EXISTS inquiries (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT,
      subject TEXT,
      message TEXT NOT NULL,
      status TEXT DEFAULT 'pending',
      notes TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Create default admin user if not exists
  const adminExists = await dbGet('SELECT id FROM users WHERE email = ?', ['admin@example.com']);
  if (!adminExists) {
    const hashedPassword = bcrypt.hashSync('admin123', 10);
    const userId = crypto.randomUUID();
    await dbRun('INSERT INTO users (id, email, password) VALUES (?, ?, ?)', [userId, 'admin@example.com', hashedPassword]);
    await dbRun('INSERT INTO user_roles (id, user_id, role) VALUES (?, ?, ?)', [crypto.randomUUID(), userId, 'admin']);
    console.log('Default admin user created: admin@example.com / admin123');
  }

  // Create default branches if not exists
  const branchesCount = await dbGet('SELECT COUNT(*) as count FROM branches');
  if (branchesCount.count === 0) {
    await dbRun(`
      INSERT INTO branches (id, city, address, display_order, is_active)
      VALUES (?, ?, ?, ?, ?)
    `, [crypto.randomUUID(), 'طرابلس', 'شارع الإدريسي المتفرع من شارع كندي بالقرب من ميدان السويحلي', 0, 1]);
    
    await dbRun(`
      INSERT INTO branches (id, city, address, display_order, is_active)
      VALUES (?, ?, ?, ?, ?)
    `, [crypto.randomUUID(), 'مصراتة', 'السوق الاستثماري بالقرب من الجامع العالي', 1, 1]);
    
    console.log('Default branches created');
  }

  // Create default phone numbers if not exists
  const phonesCount = await dbGet('SELECT COUNT(*) as count FROM phone_numbers');
  if (phonesCount.count === 0) {
    await dbRun(`
      INSERT INTO phone_numbers (id, phone_number, display_order, is_active)
      VALUES (?, ?, ?, ?)
    `, [crypto.randomUUID(), '0912122311', 0, 1]);
    
    await dbRun(`
      INSERT INTO phone_numbers (id, phone_number, display_order, is_active)
      VALUES (?, ?, ?, ?)
    `, [crypto.randomUUID(), '0913132311', 1, 1]);
    
    await dbRun(`
      INSERT INTO phone_numbers (id, phone_number, display_order, is_active)
      VALUES (?, ?, ?, ?)
    `, [crypto.randomUUID(), '0943122311', 2, 1]);
    
    console.log('Default phone numbers created');
  }

}

// Create uploads directories
const uploadsDir = path.join(__dirname, 'uploads', 'banners');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const aboutUploadsDir = path.join(__dirname, 'uploads', 'about');
if (!fs.existsSync(aboutUploadsDir)) {
  fs.mkdirSync(aboutUploadsDir, { recursive: true });
}

const galleryUploadsDir = path.join(__dirname, 'uploads', 'gallery');
if (!fs.existsSync(galleryUploadsDir)) {
  fs.mkdirSync(galleryUploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Determine upload directory based on route
    if (req.path && req.path.includes('/about-sections')) {
      cb(null, aboutUploadsDir);
    } else if (req.path && req.path.includes('/gallery')) {
      cb(null, galleryUploadsDir);
    } else {
      cb(null, uploadsDir);
    }
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Admin middleware
const requireAdmin = async (req, res, next) => {
  try {
    const userRole = await dbGet('SELECT role FROM user_roles WHERE user_id = ?', [req.user.userId]);
    if (!userRole || userRole.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }
    next();
  } catch (error) {
    return res.status(500).json({ error: 'Error checking admin role' });
  }
};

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

    const existingUser = await dbGet('SELECT id FROM users WHERE email = ?', [email]);
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const userId = crypto.randomUUID();
    
    await dbRun('INSERT INTO users (id, email, password) VALUES (?, ?, ?)', [userId, email, hashedPassword]);
    await dbRun('INSERT INTO user_roles (id, user_id, role) VALUES (?, ?, ?)', [crypto.randomUUID(), userId, 'user']);

    const token = jwt.sign({ userId, email }, JWT_SECRET, { expiresIn: '7d' });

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

    const user = await dbGet('SELECT * FROM users WHERE email = ?', [email]);
    if (!user) {
      return res.status(401).json({ error: 'Invalid login credentials' });
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid login credentials' });
    }

    const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });

    res.json({ token, user: { id: user.id, email: user.email } });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

app.get('/api/auth/me', authenticateToken, async (req, res) => {
  try {
    const user = await dbGet('SELECT id, email FROM users WHERE id = ?', [req.user.userId]);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const role = await dbGet('SELECT role FROM user_roles WHERE user_id = ?', [req.user.userId]);
    
    res.json({ 
      user: { ...user, role: role?.role || 'user' },
      isAdmin: role?.role === 'admin'
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Error fetching user' });
  }
});

app.get('/api/auth/has-role', authenticateToken, async (req, res) => {
  try {
    const { role } = req.query;
    const userRole = await dbGet('SELECT role FROM user_roles WHERE user_id = ?', [req.user.userId]);
    res.json({ hasRole: userRole?.role === role });
  } catch (error) {
    console.error('Has role error:', error);
    res.status(500).json({ error: 'Error checking role' });
  }
});

// Banners routes
app.get('/api/banners', async (req, res) => {
  try {
    const { active_only } = req.query;
    let query = 'SELECT * FROM banners';
    const params = [];

    if (active_only === 'true') {
      query += ' WHERE is_active = 1';
    }
    query += ' ORDER BY display_order';

    const banners = await dbAll(query, params);
    res.json(banners);
  } catch (error) {
    console.error('Get banners error:', error);
    res.status(500).json({ error: 'Error fetching banners' });
  }
});

app.post('/api/banners', authenticateToken, requireAdmin, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Image file is required' });
    }

    const imageUrl = `/uploads/banners/${req.file.filename}`;
    const { title, description, link_url } = req.body;

    const count = await dbGet('SELECT COUNT(*) as count FROM banners');
    const displayOrder = count.count;

    const id = crypto.randomUUID();
    await dbRun(`
      INSERT INTO banners (id, image_url, title, description, link_url, display_order)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [id, imageUrl, title || null, description || null, link_url || null, displayOrder]);

    const banner = await dbGet('SELECT * FROM banners WHERE id = ?', [id]);
    res.status(201).json(banner);
  } catch (error) {
    console.error('Create banner error:', error);
    res.status(500).json({ error: 'Error creating banner' });
  }
});

app.delete('/api/banners/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const banner = await dbGet('SELECT image_url FROM banners WHERE id = ?', [id]);
    
    if (banner) {
      // Delete file if exists
      const filePath = path.join(__dirname, banner.image_url);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await dbRun('DELETE FROM banners WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (error) {
    console.error('Delete banner error:', error);
    res.status(500).json({ error: 'Error deleting banner' });
  }
});

// Branches routes
app.get('/api/branches', async (req, res) => {
  try {
    const { active_only } = req.query;
    let query = 'SELECT * FROM branches';
    const params = [];

    if (active_only === 'true') {
      query += ' WHERE is_active = 1';
    }
    query += ' ORDER BY display_order';

    const branches = await dbAll(query, params);
    res.json(branches);
  } catch (error) {
    console.error('Get branches error:', error);
    res.status(500).json({ error: 'Error fetching branches' });
  }
});

app.post('/api/branches', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { city, address, map_url } = req.body;

    if (!city || !address) {
      return res.status(400).json({ error: 'City and address are required' });
    }

    // Generate map_image_url automatically from map_url
    const map_image_url = map_url ? generateMapImageUrl(map_url) : null;

    const count = await dbGet('SELECT COUNT(*) as count FROM branches');
    const displayOrder = count.count;

    const id = crypto.randomUUID();
    await dbRun(`
      INSERT INTO branches (id, city, address, map_url, map_image_url, display_order)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [id, city, address, map_url || null, map_image_url, displayOrder]);

    const branch = await dbGet('SELECT * FROM branches WHERE id = ?', [id]);
    res.status(201).json(branch);
  } catch (error) {
    console.error('Create branch error:', error);
    res.status(500).json({ error: 'Error creating branch' });
  }
});

app.put('/api/branches/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { city, address, map_url } = req.body;

    // Generate map_image_url automatically from map_url
    const map_image_url = map_url ? generateMapImageUrl(map_url) : null;

    await dbRun(`
      UPDATE branches 
      SET city = ?, address = ?, map_url = ?, map_image_url = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [city, address, map_url || null, map_image_url, id]);

    const branch = await dbGet('SELECT * FROM branches WHERE id = ?', [id]);
    res.json(branch);
  } catch (error) {
    console.error('Update branch error:', error);
    res.status(500).json({ error: 'Error updating branch' });
  }
});

app.delete('/api/branches/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    await dbRun('DELETE FROM branches WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (error) {
    console.error('Delete branch error:', error);
    res.status(500).json({ error: 'Error deleting branch' });
  }
});

// Phone numbers routes
app.get('/api/phone-numbers', async (req, res) => {
  try {
    const { active_only } = req.query;
    let query = 'SELECT * FROM phone_numbers';
    const params = [];

    if (active_only === 'true') {
      query += ' WHERE is_active = 1';
    }
    query += ' ORDER BY display_order';

    const phones = await dbAll(query, params);
    res.json(phones);
  } catch (error) {
    console.error('Get phone numbers error:', error);
    res.status(500).json({ error: 'Error fetching phone numbers' });
  }
});

app.post('/api/phone-numbers', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { phone_number, label } = req.body;

    if (!phone_number) {
      return res.status(400).json({ error: 'Phone number is required' });
    }

    const count = await dbGet('SELECT COUNT(*) as count FROM phone_numbers');
    const displayOrder = count.count;

    const id = crypto.randomUUID();
    await dbRun(`
      INSERT INTO phone_numbers (id, phone_number, label, display_order)
      VALUES (?, ?, ?, ?)
    `, [id, phone_number, label || null, displayOrder]);

    const phone = await dbGet('SELECT * FROM phone_numbers WHERE id = ?', [id]);
    res.status(201).json(phone);
  } catch (error) {
    console.error('Create phone number error:', error);
    res.status(500).json({ error: 'Error creating phone number' });
  }
});

app.put('/api/phone-numbers/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { phone_number, label } = req.body;

    await dbRun(`
      UPDATE phone_numbers 
      SET phone_number = ?, label = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [phone_number, label || null, id]);

    const phone = await dbGet('SELECT * FROM phone_numbers WHERE id = ?', [id]);
    res.json(phone);
  } catch (error) {
    console.error('Update phone number error:', error);
    res.status(500).json({ error: 'Error updating phone number' });
  }
});

app.delete('/api/phone-numbers/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    await dbRun('DELETE FROM phone_numbers WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (error) {
    console.error('Delete phone number error:', error);
    res.status(500).json({ error: 'Error deleting phone number' });
  }
});

// Users routes (Admin only)
app.get('/api/users', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const users = await dbAll(`
      SELECT 
        u.id,
        u.email,
        u.created_at,
        ur.role
      FROM users u
      LEFT JOIN user_roles ur ON u.id = ur.user_id
      ORDER BY u.created_at DESC
    `);
    res.json(users);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Error fetching users' });
  }
});

app.post('/api/users', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { email, password, role } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const existingUser = await dbGet('SELECT id FROM users WHERE email = ?', [email]);
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const userId = crypto.randomUUID();
    
    await dbRun('INSERT INTO users (id, email, password) VALUES (?, ?, ?)', [userId, email, hashedPassword]);
    await dbRun('INSERT INTO user_roles (id, user_id, role) VALUES (?, ?, ?)', [
      crypto.randomUUID(),
      userId,
      role || 'user'
    ]);

    const user = await dbGet(`
      SELECT 
        u.id,
        u.email,
        u.created_at,
        ur.role
      FROM users u
      LEFT JOIN user_roles ur ON u.id = ur.user_id
      WHERE u.id = ?
    `, [userId]);

    res.status(201).json(user);
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ error: 'Error creating user' });
  }
});

app.put('/api/users/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { email, password, role } = req.body;

    if (email) {
      const existingUser = await dbGet('SELECT id FROM users WHERE email = ? AND id != ?', [email, id]);
      if (existingUser) {
        return res.status(400).json({ error: 'Email already registered' });
      }
      await dbRun('UPDATE users SET email = ? WHERE id = ?', [email, id]);
    }

    if (password) {
      if (password.length < 6) {
        return res.status(400).json({ error: 'Password must be at least 6 characters' });
      }
      const hashedPassword = await bcrypt.hash(password, 10);
      await dbRun('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, id]);
    }

    if (role) {
      await dbRun('UPDATE user_roles SET role = ? WHERE user_id = ?', [role, id]);
    }

    const user = await dbGet(`
      SELECT 
        u.id,
        u.email,
        u.created_at,
        ur.role
      FROM users u
      LEFT JOIN user_roles ur ON u.id = ur.user_id
      WHERE u.id = ?
    `, [id]);

    res.json(user);
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ error: 'Error updating user' });
  }
});

app.delete('/api/users/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Prevent deleting yourself
    if (id === req.user.userId) {
      return res.status(400).json({ error: 'Cannot delete your own account' });
    }

    await dbRun('DELETE FROM users WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ error: 'Error deleting user' });
  }
});

// About sections routes
app.get('/api/about-sections', async (req, res) => {
  try {
    const { active_only } = req.query;
    let query = 'SELECT * FROM about_sections';
    const params = [];

    if (active_only === 'true') {
      query += ' WHERE is_active = 1';
    }
    query += ' ORDER BY display_order';

    const sections = await dbAll(query, params);
    res.json(sections);
  } catch (error) {
    console.error('Get about sections error:', error);
    res.status(500).json({ error: 'Error fetching about sections' });
  }
});

app.post('/api/about-sections', authenticateToken, requireAdmin, upload.single('image'), async (req, res) => {
  try {
    const { title, content } = req.body;

    if (!content) {
      return res.status(400).json({ error: 'Content is required' });
    }

    const imageUrl = req.file ? `/uploads/about/${req.file.filename}` : null;

    const count = await dbGet('SELECT COUNT(*) as count FROM about_sections');
    const displayOrder = count.count;

    const id = crypto.randomUUID();
    await dbRun(`
      INSERT INTO about_sections (id, title, content, image_url, display_order)
      VALUES (?, ?, ?, ?, ?)
    `, [id, title || null, content, imageUrl, displayOrder]);

    const section = await dbGet('SELECT * FROM about_sections WHERE id = ?', [id]);
    res.status(201).json(section);
  } catch (error) {
    console.error('Create about section error:', error);
    res.status(500).json({ error: 'Error creating about section' });
  }
});

app.put('/api/about-sections/:id', authenticateToken, requireAdmin, upload.single('image'), async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, is_active } = req.body;

    let imageUrl = null;
    if (req.file) {
      imageUrl = `/uploads/about/${req.file.filename}`;
      // Delete old image if exists
      const oldSection = await dbGet('SELECT image_url FROM about_sections WHERE id = ?', [id]);
      if (oldSection?.image_url) {
        const oldPath = path.join(__dirname, oldSection.image_url);
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }
      await dbRun(`
        UPDATE about_sections 
        SET title = ?, content = ?, image_url = ?, is_active = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `, [title || null, content, imageUrl, is_active !== undefined ? is_active : 1, id]);
    } else {
      await dbRun(`
        UPDATE about_sections 
        SET title = ?, content = ?, is_active = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `, [title || null, content, is_active !== undefined ? is_active : 1, id]);
    }

    const section = await dbGet('SELECT * FROM about_sections WHERE id = ?', [id]);
    res.json(section);
  } catch (error) {
    console.error('Update about section error:', error);
    res.status(500).json({ error: 'Error updating about section' });
  }
});

app.delete('/api/about-sections/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const section = await dbGet('SELECT image_url FROM about_sections WHERE id = ?', [id]);
    
    if (section?.image_url) {
      const filePath = path.join(__dirname, section.image_url);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await dbRun('DELETE FROM about_sections WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (error) {
    console.error('Delete about section error:', error);
    res.status(500).json({ error: 'Error deleting about section' });
  }
});

// Site settings routes
app.get('/api/site-settings', async (req, res) => {
  try {
    const settings = await dbAll('SELECT * FROM site_settings');
    const settingsObj = {};
    settings.forEach(setting => {
      settingsObj[setting.key] = setting.value;
    });
    res.json(settingsObj);
  } catch (error) {
    console.error('Get site settings error:', error);
    res.status(500).json({ error: 'Error fetching site settings' });
  }
});

app.get('/api/site-settings/:key', async (req, res) => {
  try {
    const { key } = req.params;
    const setting = await dbGet('SELECT value FROM site_settings WHERE key = ?', [key]);
    res.json({ key, value: setting?.value || null });
  } catch (error) {
    console.error('Get site setting error:', error);
    res.status(500).json({ error: 'Error fetching site setting' });
  }
});

app.put('/api/site-settings', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const settings = req.body;

    for (const [key, value] of Object.entries(settings)) {
      const existing = await dbGet('SELECT id FROM site_settings WHERE key = ?', [key]);
      if (existing) {
        await dbRun('UPDATE site_settings SET value = ?, updated_at = CURRENT_TIMESTAMP WHERE key = ?', [value || null, key]);
      } else {
        await dbRun('INSERT INTO site_settings (id, key, value) VALUES (?, ?, ?)', [crypto.randomUUID(), key, value || null]);
      }
    }

    const allSettings = await dbAll('SELECT * FROM site_settings');
    const settingsObj = {};
    allSettings.forEach(setting => {
      settingsObj[setting.key] = setting.value;
    });
    res.json(settingsObj);
  } catch (error) {
    console.error('Update site settings error:', error);
    res.status(500).json({ error: 'Error updating site settings' });
  }
});

// Gallery images routes
app.get('/api/gallery/images', async (req, res) => {
  try {
    const { active_only } = req.query;
    let query = 'SELECT * FROM gallery_images WHERE 1=1';
    const params = [];

    if (active_only === 'true') {
      query += ' AND is_active = 1';
    }

    query += ' ORDER BY display_order, created_at DESC';

    const images = await dbAll(query, params);
    res.json(images);
  } catch (error) {
    console.error('Get gallery images error:', error);
    res.status(500).json({ error: 'Error fetching gallery images' });
  }
});

app.post('/api/gallery/images', authenticateToken, requireAdmin, upload.single('image'), async (req, res) => {
  try {
    const { title, description } = req.body;

    if (!req.file) {
      return res.status(400).json({ error: 'Image is required' });
    }

    const imageUrl = `/uploads/gallery/${req.file.filename}`;

    const count = await dbGet('SELECT COUNT(*) as count FROM gallery_images');
    const displayOrder = count.count;

    const id = crypto.randomUUID();
    await dbRun(`
      INSERT INTO gallery_images (id, title, description, image_url, display_order)
      VALUES (?, ?, ?, ?, ?)
    `, [id, title || null, description || null, imageUrl, displayOrder]);

    const image = await dbGet('SELECT * FROM gallery_images WHERE id = ?', [id]);

    res.status(201).json(image);
  } catch (error) {
    console.error('Create gallery image error:', error);
    res.status(500).json({ error: 'Error creating gallery image' });
  }
});

app.put('/api/gallery/images/:id', authenticateToken, requireAdmin, upload.single('image'), async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, is_active, display_order } = req.body;

    let imageUrl = null;
    if (req.file) {
      imageUrl = `/uploads/gallery/${req.file.filename}`;
      // Delete old image if exists
      const oldImage = await dbGet('SELECT image_url FROM gallery_images WHERE id = ?', [id]);
      if (oldImage?.image_url) {
        const oldPath = path.join(__dirname, oldImage.image_url);
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }
    }

    const updates = [];
    const params = [];

    if (imageUrl) {
      updates.push('image_url = ?');
      params.push(imageUrl);
    }
    if (title !== undefined) {
      updates.push('title = ?');
      params.push(title || null);
    }
    if (description !== undefined) {
      updates.push('description = ?');
      params.push(description || null);
    }
    if (is_active !== undefined) {
      updates.push('is_active = ?');
      params.push(is_active);
    }
    if (display_order !== undefined) {
      updates.push('display_order = ?');
      params.push(display_order);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    updates.push('updated_at = CURRENT_TIMESTAMP');
    params.push(id);

    await dbRun(`
      UPDATE gallery_images 
      SET ${updates.join(', ')}
      WHERE id = ?
    `, params);

    const image = await dbGet('SELECT * FROM gallery_images WHERE id = ?', [id]);

    res.json(image);
  } catch (error) {
    console.error('Update gallery image error:', error);
    res.status(500).json({ error: 'Error updating gallery image' });
  }
});

app.delete('/api/gallery/images/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const image = await dbGet('SELECT image_url FROM gallery_images WHERE id = ?', [id]);
    
    if (image?.image_url) {
      const filePath = path.join(__dirname, image.image_url);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await dbRun('DELETE FROM gallery_images WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (error) {
    console.error('Delete gallery image error:', error);
    res.status(500).json({ error: 'Error deleting gallery image' });
  }
});

// Inquiries/Orders routes
app.get('/api/inquiries', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { status } = req.query;
    let query = 'SELECT * FROM inquiries';
    const params = [];

    if (status) {
      query += ' WHERE status = ?';
      params.push(status);
    }
    query += ' ORDER BY created_at DESC';

    const inquiries = await dbAll(query, params);
    res.json(inquiries);
  } catch (error) {
    console.error('Get inquiries error:', error);
    res.status(500).json({ error: 'Error fetching inquiries' });
  }
});

app.get('/api/inquiries/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const inquiry = await dbGet('SELECT * FROM inquiries WHERE id = ?', [id]);
    if (!inquiry) {
      return res.status(404).json({ error: 'Inquiry not found' });
    }
    res.json(inquiry);
  } catch (error) {
    console.error('Get inquiry error:', error);
    res.status(500).json({ error: 'Error fetching inquiry' });
  }
});

app.post('/api/inquiries', async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Name, email, and message are required' });
    }

    const id = crypto.randomUUID();
    await dbRun(`
      INSERT INTO inquiries (id, name, email, phone, subject, message, status)
      VALUES (?, ?, ?, ?, ?, ?, 'pending')
    `, [id, name, email, phone || null, subject || null, message]);

    const inquiry = await dbGet('SELECT * FROM inquiries WHERE id = ?', [id]);
    res.status(201).json(inquiry);
  } catch (error) {
    console.error('Create inquiry error:', error);
    res.status(500).json({ error: 'Error creating inquiry' });
  }
});

app.put('/api/inquiries/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;

    const updates = [];
    const params = [];

    if (status !== undefined) {
      updates.push('status = ?');
      params.push(status);
    }
    if (notes !== undefined) {
      updates.push('notes = ?');
      params.push(notes);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    updates.push('updated_at = CURRENT_TIMESTAMP');
    params.push(id);

    await dbRun(`
      UPDATE inquiries 
      SET ${updates.join(', ')}
      WHERE id = ?
    `, params);

    const inquiry = await dbGet('SELECT * FROM inquiries WHERE id = ?', [id]);
    res.json(inquiry);
  } catch (error) {
    console.error('Update inquiry error:', error);
    res.status(500).json({ error: 'Error updating inquiry' });
  }
});

app.delete('/api/inquiries/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    await dbRun('DELETE FROM inquiries WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (error) {
    console.error('Delete inquiry error:', error);
    res.status(500).json({ error: 'Error deleting inquiry' });
  }
});

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Initialize database and start server
initDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}).catch((error) => {
  console.error('Failed to initialize database:', error);
  process.exit(1);
});
