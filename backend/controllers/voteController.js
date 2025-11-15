const db = require('../config/database');

// Votar en una publicación
const vote = async (req, res) => {
  try {
    const { postId } = req.params;
    const { tipo } = req.body;

    if (!tipo || !['up', 'down'].includes(tipo)) {
      return res.status(400).json({ error: 'Tipo de voto inválido. Usa "up" o "down"' });
    }

    // Verificar que la publicación existe
    const post = await db.get('SELECT * FROM publicaciones WHERE id = ? AND publicado = 1', [postId]);

    if (!post) {
      return res.status(404).json({ error: 'Publicación no encontrada' });
    }

    // Verificar si ya votó
    const existingVote = await db.get(
      'SELECT * FROM votos WHERE publicacion_id = ? AND usuario_id = ?',
      [postId, req.user.id]
    );

    if (existingVote) {
      if (existingVote.tipo === tipo) {
        // Remover voto si es el mismo tipo
        await db.run(
          'DELETE FROM votos WHERE publicacion_id = ? AND usuario_id = ?',
          [postId, req.user.id]
        );
        return res.json({ message: 'Voto removido', vote: null });
      } else {
        // Cambiar tipo de voto
        await db.run(
          'UPDATE votos SET tipo = ? WHERE publicacion_id = ? AND usuario_id = ?',
          [tipo, postId, req.user.id]
        );
        return res.json({ message: 'Voto actualizado', vote: tipo });
      }
    }

    // Crear nuevo voto
    await db.run(
      'INSERT INTO votos (publicacion_id, usuario_id, tipo) VALUES (?, ?, ?)',
      [postId, req.user.id, tipo]
    );

    res.status(201).json({ message: 'Voto registrado', vote: tipo });
  } catch (error) {
    console.error('Error votando:', error);
    res.status(500).json({ error: 'Error al registrar voto' });
  }
};

// Obtener votos de una publicación
const getVotes = async (req, res) => {
  try {
    const { postId } = req.params;

    const votos = await db.all(`
      SELECT tipo, COUNT(*) as count
      FROM votos
      WHERE publicacion_id = ?
      GROUP BY tipo
    `, [postId]);

    const result = {
      up: votos.find(v => v.tipo === 'up')?.count || 0,
      down: votos.find(v => v.tipo === 'down')?.count || 0
    };

    // Si el usuario está autenticado, incluir su voto
    if (req.user) {
      const userVote = await db.get(
        'SELECT tipo FROM votos WHERE publicacion_id = ? AND usuario_id = ?',
        [postId, req.user.id]
      );
      result.userVote = userVote?.tipo || null;
    }

    res.json(result);
  } catch (error) {
    console.error('Error obteniendo votos:', error);
    res.status(500).json({ error: 'Error al obtener votos' });
  }
};

module.exports = {
  vote,
  getVotes
};
