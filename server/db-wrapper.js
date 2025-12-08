import initSqlJs from 'sql.js';
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

let SQL = null;
let dbInstance = null;
let dbPath = null;

export async function initDatabase(path) {
  dbPath = path;
  
  if (!SQL) {
    // Load sql.js with wasm file
    const wasmPath = join(dirname(fileURLToPath(import.meta.url)), 'node_modules', 'sql.js', 'dist', 'sql-wasm.wasm');
    SQL = await initSqlJs({
      locateFile: (file) => {
        if (file.endsWith('.wasm')) {
          return wasmPath;
        }
        return file;
      }
    });
  }
  
  if (existsSync(path)) {
    const buffer = readFileSync(path);
    dbInstance = new SQL.Database(new Uint8Array(buffer));
  } else {
    dbInstance = new SQL.Database();
  }
  
  return dbInstance;
}

function saveDatabase() {
  if (!dbInstance || !dbPath) {
    return;
  }
  try {
    const data = dbInstance.export();
    const buffer = Buffer.from(data);
    writeFileSync(dbPath, buffer);
  } catch (error: any) {
    // Ignore save errors in some cases
    if (error && error.message && !error.message.includes('ENOENT')) {
      console.error('Error saving database:', error);
    }
  }
}

// Wrapper class to mimic better-sqlite3 API
export class Database {
  constructor(path) {
    this.path = path;
    this.db = null;
    this.ready = false;
    this.initPromise = initDatabase(path).then(db => {
      this.db = db;
      this.ready = true;
      return db;
    });
  }
  
  async _ensureInit() {
    if (!this.ready) {
      await this.initPromise;
    }
    if (!this.db) {
      throw new Error('Database initialization failed');
    }
    return this.db;
  }
  
  prepare(sql) {
    return new Statement(this, sql);
  }
  
  exec(sql) {
    if (!this.ready || !this.db) {
      throw new Error('Database not initialized. Call _ensureInit() first.');
    }
    // Split SQL by semicolons and execute each statement
    const statements = sql.split(';').filter(s => s.trim());
    for (const stmt of statements) {
      if (stmt.trim()) {
        try {
          this.db.run(stmt);
        } catch (error: any) {
          // Ignore errors for statements that might already exist
          if (error && error.message && !error.message.includes('already exists')) {
            throw error;
          }
        }
      }
    }
    saveDatabase();
  }
  
  close() {
    if (this.db) {
      saveDatabase();
      this.db.close();
      this.db = null;
      this.ready = false;
    }
  }
}

class Statement {
  constructor(db, sql) {
    this.db = db;
    this.sql = sql;
    this.stmt = null;
  }
  
  _getStmt() {
    if (!this.db.ready || !this.db.db) {
      throw new Error('Database not initialized. Call _ensureInit() first.');
    }
    if (!this.stmt) {
      this.stmt = this.db.db.prepare(this.sql);
    }
    return this.stmt;
  }
  
  run(...params) {
    const stmt = this._getStmt();
    if (params.length > 0) {
      stmt.bind(params);
    }
    stmt.step();
    stmt.reset();
    saveDatabase();
    return { changes: 1 };
  }
  
  get(...params) {
    const stmt = this._getStmt();
    if (params.length > 0) {
      stmt.bind(params);
    }
    const hasRow = stmt.step();
    if (hasRow) {
      const row = stmt.getAsObject();
      stmt.reset();
      return row;
    }
    stmt.reset();
    return undefined;
  }
  
  all(...params) {
    const stmt = this._getStmt();
    if (params.length > 0) {
      stmt.bind(params);
    }
    const results = [];
    while (stmt.step()) {
      results.push(stmt.getAsObject());
    }
    stmt.reset();
    return results;
  }
}

