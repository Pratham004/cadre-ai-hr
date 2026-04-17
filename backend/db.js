/**
 * Database connection module (SQLite via sql.js - pure JS, no native build)
 */

const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const dbPath = path.resolve(__dirname, process.env.DB_PATH || '../database/cadre.db');

let db = null;

async function getDb() {
  if (db) return db;

  const SQL = await initSqlJs();
  const fileBuffer = fs.readFileSync(dbPath);
  db = new SQL.Database(fileBuffer);
  
  // Enable foreign keys
  db.run("PRAGMA foreign_keys = ON");
  
  console.log('📀 Database connected:', dbPath);
  return db;
}

// Save DB periodically (sql.js is in-memory after load)
function saveDb() {
  if (db) {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(dbPath, buffer);
  }
}

// Helper: run a query and return results as array of objects
function queryAll(sql, params = []) {
  if (!db) throw new Error('Database not initialized');
  const stmt = db.prepare(sql);
  if (params.length) stmt.bind(params);
  
  const results = [];
  while (stmt.step()) {
    results.push(stmt.getAsObject());
  }
  stmt.free();
  return results;
}

// Helper: run a query and return first result
function queryOne(sql, params = []) {
  const results = queryAll(sql, params);
  return results.length > 0 ? results[0] : null;
}

// Helper: run INSERT/UPDATE/DELETE
function execute(sql, params = []) {
  if (!db) throw new Error('Database not initialized');
  db.run(sql, params);
  saveDb();
  return {
    lastInsertRowid: db.exec("SELECT last_insert_rowid()")[0]?.values[0][0],
    changes: db.getRowsModified()
  };
}

module.exports = { getDb, queryAll, queryOne, execute, saveDb };
