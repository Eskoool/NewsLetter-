const { verifyToken } = require('../config/jwt');

const authenticate = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({ error: 'Token no proporcionado' });
    }

    const decoded = verifyToken(token);

    if (!decoded) {
      return res.status(401).json({ error: 'Token inválido o expirado' });
    }

    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Error de autenticación' });
  }
};

const isAdmin = (req, res, next) => {
  if (!req.user || !req.user.es_admin) {
    return res.status(403).json({ error: 'Acceso denegado. Se requieren permisos de administrador' });
  }
  next();
};

module.exports = {
  authenticate,
  isAdmin
};
