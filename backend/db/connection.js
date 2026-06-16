// ============================================================
//  db/connection.js
//  Conexión a SQLite usando better-sqlite3.
//  Si el archivo .db no existe, lo crea y lo puebla
//  automáticamente ejecutando ../db/Script.sql
// ============================================================

const Database = require('better-sqlite3');
const path     = require('path');
const fs       = require('fs');

const DB_PATH     = path.join(__dirname, '../../db/dulce_descontrol.db');
const SCRIPT_PATH = path.join(__dirname, '../../db/Script.sql');

let db = null;

function getConnection() {
  if (db) return db;

  const isNew = !fs.existsSync(DB_PATH);

  db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  if (isNew) {
    if (!fs.existsSync(SCRIPT_PATH)) {
      throw new Error(`No se encontró Script.sql en: ${SCRIPT_PATH}`);
    }
    const script = fs.readFileSync(SCRIPT_PATH, 'utf-8');
    db.exec(script);
    console.log('✓ Base de datos inicializada y poblada desde Script.sql');
  } else {
    console.log('✓ Conexión a base de datos existente establecida');
  }

  return db;
}

module.exports = { getConnection };
