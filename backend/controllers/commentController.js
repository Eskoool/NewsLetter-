const db = require('../config/database');

// Obtener comentarios de una publicación
const getComments = async (req, res) => {
  try {
    const { postId } = req.params;

    const comments = await db.all(`
      SELECT
        c.*,
        u.nombre as usuario_nombre,
        u.avatar as usuario_avatar
      FROM comentarios c
      INNER JOIN usuarios u ON c.usuario_id = u.id
      WHERE c.publicacion_id = ? AND c.activo = 1
      ORDER BY c.created_at DESC
    `, [postId]);

    res.json(comments);
  } catch (error) {
    console.error('Error obteniendo comentarios:', error);
    res.status(500).json({ error: 'Error al obtener comentarios' });
  }
};

// Crear comentario (requiere autenticación)
const createComment = async (req, res) => {
  try {
    const { postId } = req.params;
    const { contenido } = req.body;

    if (!contenido || contenido.trim().length === 0) {
      return res.status(400).json({ error: 'El comentario no puede estar vacío' });
    }

    // Verificar que la publicación existe y está publicada
    const post = await db.get('SELECT * FROM publicaciones WHERE id = ? AND publicado = 1', [postId]);

    if (!post) {
      return res.status(404).json({ error: 'Publicación no encontrada' });
    }

    const result = await db.run(
      'INSERT INTO comentarios (publicacion_id, usuario_id, contenido) VALUES (?, ?, ?)',
      [postId, req.user.id, contenido.trim()]
    );

    const comment = await db.get(`
      SELECT
        c.*,
        u.nombre as usuario_nombre,
        u.avatar as usuario_avatar
      FROM comentarios c
      INNER JOIN usuarios u ON c.usuario_id = u.id
      WHERE c.id = ?
    `, [result.id]);

    res.status(201).json({
      message: 'Comentario creado exitosamente',
      comment
    });
  } catch (error) {
    console.error('Error creando comentario:', error);
    res.status(500).json({ error: 'Error al crear comentario' });
  }
};

// Eliminar comentario (solo el autor o admin)
const deleteComment = async (req, res) => {
  try {
    const { id } = req.params;

    const comment = await db.get('SELECT * FROM comentarios WHERE id = ?', [id]);

    if (!comment) {
      return res.status(404).json({ error: 'Comentario no encontrado' });
    }

    // Verificar permisos
    if (comment.usuario_id !== req.user.id && !req.user.es_admin) {
      return res.status(403).json({ error: 'No tienes permiso para eliminar este comentario' });
    }

    await db.run('UPDATE comentarios SET activo = 0 WHERE id = ?', [id]);

    res.json({ message: 'Comentario eliminado exitosamente' });
  } catch (error) {
    console.error('Error eliminando comentario:', error);
    res.status(500).json({ error: 'Error al eliminar comentario' });
  }
};

module.exports = {
  getComments,
  createComment,
  deleteComment
};
