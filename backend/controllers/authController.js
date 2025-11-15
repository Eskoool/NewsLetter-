const bcrypt = require('bcryptjs');
const { generateToken } = require('../config/jwt');
const db = require('../config/database');

const register = async (req, res) => {
  try {
    const { email, password, nombre } = req.body;

    if (!email || !password || !nombre) {
      return res.status(400).json({ error: 'Todos los campos son requeridos' });
    }

    // Verificar si el usuario ya existe
    const existingUser = await db.get('SELECT * FROM usuarios WHERE email = ?', [email]);

    if (existingUser) {
      return res.status(400).json({ error: 'El email ya está registrado' });
    }

    // Hash de la contraseña
    const hashedPassword = await bcrypt.hash(password, 10);

    // Crear usuario
    const result = await db.run(
      'INSERT INTO usuarios (email, password, nombre) VALUES (?, ?, ?)',
      [email, hashedPassword, nombre]
    );

    // Generar token
    const token = generateToken({
      id: result.id,
      email,
      nombre,
      es_admin: 0
    });

    res.status(201).json({
      message: 'Usuario registrado exitosamente',
      token,
      user: { id: result.id, email, nombre, es_admin: 0 }
    });
  } catch (error) {
    console.error('Error en registro:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email y contraseña son requeridos' });
    }

    // Buscar usuario
    const user = await db.get('SELECT * FROM usuarios WHERE email = ? AND activo = 1', [email]);

    if (!user) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    // Verificar contraseña
    const validPassword = await bcrypt.compare(password, user.password);

    if (!validPassword) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    // Generar token
    const token = generateToken({
      id: user.id,
      email: user.email,
      nombre: user.nombre,
      es_admin: user.es_admin
    });

    res.json({
      message: 'Login exitoso',
      token,
      user: {
        id: user.id,
        email: user.email,
        nombre: user.nombre,
        es_admin: user.es_admin,
        avatar: user.avatar
      }
    });
  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
};

const getProfile = async (req, res) => {
  try {
    const user = await db.get(
      'SELECT id, email, nombre, avatar, es_admin, created_at FROM usuarios WHERE id = ?',
      [req.user.id]
    );

    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    res.json(user);
  } catch (error) {
    console.error('Error obteniendo perfil:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
};

module.exports = {
  register,
  login,
  getProfile
};
