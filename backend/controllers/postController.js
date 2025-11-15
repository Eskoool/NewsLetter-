const db = require('../config/database');

// Obtener todas las publicaciones (públicas o todas si es admin)
const getPosts = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    let sql = `
      SELECT
        p.*,
        u.nombre as autor_nombre,
        COUNT(DISTINCT c.id) as total_comentarios,
        SUM(CASE WHEN v.tipo = 'up' THEN 1 ELSE 0 END) as votos_up,
        SUM(CASE WHEN v.tipo = 'down' THEN 1 ELSE 0 END) as votos_down
      FROM publicaciones p
      LEFT JOIN usuarios u ON p.autor_id = u.id
      LEFT JOIN comentarios c ON p.id = c.publicacion_id AND c.activo = 1
      LEFT JOIN votos v ON p.id = v.publicacion_id
    `;

    // Si no es admin, solo mostrar publicadas
    if (!req.user || !req.user.es_admin) {
      sql += ' WHERE p.publicado = 1';
    }

    sql += `
      GROUP BY p.id
      ORDER BY p.created_at DESC
      LIMIT ? OFFSET ?
    `;

    const posts = await db.all(sql, [parseInt(limit), offset]);

    // Contar total
    let countSql = 'SELECT COUNT(*) as total FROM publicaciones';
    if (!req.user || !req.user.es_admin) {
      countSql += ' WHERE publicado = 1';
    }

    const { total } = await db.get(countSql);

    res.json({
      posts,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error obteniendo publicaciones:', error);
    res.status(500).json({ error: 'Error al obtener publicaciones' });
  }
};

// Obtener una publicación por ID
const getPostById = async (req, res) => {
  try {
    const { id } = req.params;

    const post = await db.get(`
      SELECT
        p.*,
        u.nombre as autor_nombre,
        u.avatar as autor_avatar
      FROM publicaciones p
      LEFT JOIN usuarios u ON p.autor_id = u.id
      WHERE p.id = ?
    `, [id]);

    if (!post) {
      return res.status(404).json({ error: 'Publicación no encontrada' });
    }

    // Verificar permisos si no está publicada
    if (!post.publicado && (!req.user || !req.user.es_admin)) {
      return res.status(403).json({ error: 'Acceso denegado' });
    }

    // Incrementar vistas
    await db.run('UPDATE publicaciones SET vistas = vistas + 1 WHERE id = ?', [id]);

    // Obtener votos
    const votos = await db.all(`
      SELECT tipo, COUNT(*) as count
      FROM votos
      WHERE publicacion_id = ?
      GROUP BY tipo
    `, [id]);

    post.votos_up = votos.find(v => v.tipo === 'up')?.count || 0;
    post.votos_down = votos.find(v => v.tipo === 'down')?.count || 0;

    // Si el usuario está autenticado, verificar su voto
    if (req.user) {
      const userVote = await db.get(
        'SELECT tipo FROM votos WHERE publicacion_id = ? AND usuario_id = ?',
        [id, req.user.id]
      );
      post.user_vote = userVote?.tipo || null;
    }

    res.json(post);
  } catch (error) {
    console.error('Error obteniendo publicación:', error);
    res.status(500).json({ error: 'Error al obtener publicación' });
  }
};

// Crear publicación (solo admin)
const createPost = async (req, res) => {
  try {
    const { titulo, contenido, resumen, tipo_contenido, media_url, thumbnail_url, publicado } = req.body;

    if (!titulo || !contenido) {
      return res.status(400).json({ error: 'Título y contenido son requeridos' });
    }

    const result = await db.run(`
      INSERT INTO publicaciones (
        titulo, contenido, resumen, tipo_contenido, media_url, thumbnail_url, autor_id, publicado
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [titulo, contenido, resumen, tipo_contenido || 'text', media_url, thumbnail_url, req.user.id, publicado || 0]);

    const post = await db.get('SELECT * FROM publicaciones WHERE id = ?', [result.id]);

    res.status(201).json({
      message: 'Publicación creada exitosamente',
      post
    });
  } catch (error) {
    console.error('Error creando publicación:', error);
    res.status(500).json({ error: 'Error al crear publicación' });
  }
};

// Actualizar publicación (solo admin)
const updatePost = async (req, res) => {
  try {
    const { id } = req.params;
    const { titulo, contenido, resumen, tipo_contenido, media_url, thumbnail_url, publicado } = req.body;

    const post = await db.get('SELECT * FROM publicaciones WHERE id = ?', [id]);

    if (!post) {
      return res.status(404).json({ error: 'Publicación no encontrada' });
    }

    await db.run(`
      UPDATE publicaciones
      SET titulo = ?, contenido = ?, resumen = ?, tipo_contenido = ?,
          media_url = ?, thumbnail_url = ?, publicado = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [titulo, contenido, resumen, tipo_contenido, media_url, thumbnail_url, publicado, id]);

    const updatedPost = await db.get('SELECT * FROM publicaciones WHERE id = ?', [id]);

    res.json({
      message: 'Publicación actualizada exitosamente',
      post: updatedPost
    });
  } catch (error) {
    console.error('Error actualizando publicación:', error);
    res.status(500).json({ error: 'Error al actualizar publicación' });
  }
};

// Eliminar publicación (solo admin)
const deletePost = async (req, res) => {
  try {
    const { id } = req.params;

    const post = await db.get('SELECT * FROM publicaciones WHERE id = ?', [id]);

    if (!post) {
      return res.status(404).json({ error: 'Publicación no encontrada' });
    }

    await db.run('DELETE FROM publicaciones WHERE id = ?', [id]);

    res.json({ message: 'Publicación eliminada exitosamente' });
  } catch (error) {
    console.error('Error eliminando publicación:', error);
    res.status(500).json({ error: 'Error al eliminar publicación' });
  }
};

module.exports = {
  getPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost
};
