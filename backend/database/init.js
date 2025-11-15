const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const path = require('path');
require('dotenv').config();

const dbPath = process.env.DB_PATH || path.join(__dirname, 'newsletter.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  // Tabla de usuarios
  db.run(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      nombre TEXT NOT NULL,
      avatar TEXT,
      es_admin INTEGER DEFAULT 0,
      activo INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Tabla de suscriptores
  db.run(`
    CREATE TABLE IF NOT EXISTS suscriptores (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      nombre TEXT NOT NULL,
      activo INTEGER DEFAULT 1,
      token_confirmacion TEXT,
      confirmado INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Tabla de publicaciones
  db.run(`
    CREATE TABLE IF NOT EXISTS publicaciones (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      titulo TEXT NOT NULL,
      contenido TEXT NOT NULL,
      resumen TEXT,
      tipo_contenido TEXT DEFAULT 'text',
      media_url TEXT,
      thumbnail_url TEXT,
      autor_id INTEGER,
      publicado INTEGER DEFAULT 0,
      vistas INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (autor_id) REFERENCES usuarios(id)
    )
  `);

  // Tabla de comentarios
  db.run(`
    CREATE TABLE IF NOT EXISTS comentarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      publicacion_id INTEGER NOT NULL,
      usuario_id INTEGER NOT NULL,
      contenido TEXT NOT NULL,
      activo INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (publicacion_id) REFERENCES publicaciones(id) ON DELETE CASCADE,
      FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    )
  `);

  // Tabla de votos
  db.run(`
    CREATE TABLE IF NOT EXISTS votos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      publicacion_id INTEGER NOT NULL,
      usuario_id INTEGER NOT NULL,
      tipo TEXT CHECK(tipo IN ('up', 'down')) NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(publicacion_id, usuario_id),
      FOREIGN KEY (publicacion_id) REFERENCES publicaciones(id) ON DELETE CASCADE,
      FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    )
  `);

  // Crear usuario administrador por defecto
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@bitsdeconocimiento.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin123!';

  const hashedPassword = bcrypt.hashSync(adminPassword, 10);

  db.run(`
    INSERT OR IGNORE INTO usuarios (email, password, nombre, es_admin)
    VALUES (?, ?, ?, ?)
  `, [adminEmail, hashedPassword, 'Administrador', 1], (err) => {
    if (err) {
      console.error('Error creando usuario admin:', err);
    } else {
      console.log('✓ Usuario administrador creado');
      console.log(`  Email: ${adminEmail}`);
      console.log(`  Password: ${adminPassword}`);
    }
  });

  console.log('✓ Base de datos inicializada correctamente');
});

db.close();
