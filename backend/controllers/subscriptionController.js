const axios = require('axios');
const crypto = require('crypto');
const db = require('../config/database');

const subscribe = async (req, res) => {
  try {
    const { email, nombre } = req.body;

    if (!email || !nombre) {
      return res.status(400).json({ error: 'Email y nombre son requeridos' });
    }

    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Email no válido' });
    }

    // Verificar si ya está suscrito
    const existing = await db.get('SELECT * FROM suscriptores WHERE email = ?', [email]);

    if (existing) {
      if (existing.activo) {
        return res.status(400).json({ error: 'Este email ya está suscrito' });
      } else {
        // Reactivar suscripción
        await db.run('UPDATE suscriptores SET activo = 1, nombre = ? WHERE email = ?', [nombre, email]);

        // Enviar a n8n
        await sendToN8N({ email, nombre, action: 'resubscribe' });

        return res.json({ message: 'Suscripción reactivada exitosamente' });
      }
    }

    // Generar token de confirmación
    const token = crypto.randomBytes(32).toString('hex');

    // Insertar nuevo suscriptor
    await db.run(
      'INSERT INTO suscriptores (email, nombre, token_confirmacion) VALUES (?, ?, ?)',
      [email, nombre, token]
    );

    // Enviar a n8n webhook
    await sendToN8N({
      email,
      nombre,
      token,
      confirmationUrl: `${process.env.FRONTEND_URL}/confirm?token=${token}`,
      action: 'subscribe'
    });

    res.status(201).json({
      message: 'Suscripción exitosa. Revisa tu email para confirmar.',
      requiresConfirmation: true
    });
  } catch (error) {
    console.error('Error en suscripción:', error);
    res.status(500).json({ error: 'Error al procesar la suscripción' });
  }
};

const confirmSubscription = async (req, res) => {
  try {
    const { token } = req.body;

    const subscriber = await db.get(
      'SELECT * FROM suscriptores WHERE token_confirmacion = ? AND confirmado = 0',
      [token]
    );

    if (!subscriber) {
      return res.status(400).json({ error: 'Token inválido o ya confirmado' });
    }

    await db.run(
      'UPDATE suscriptores SET confirmado = 1 WHERE id = ?',
      [subscriber.id]
    );

    // Notificar a n8n
    await sendToN8N({
      email: subscriber.email,
      nombre: subscriber.nombre,
      action: 'confirmed'
    });

    res.json({ message: 'Suscripción confirmada exitosamente' });
  } catch (error) {
    console.error('Error confirmando suscripción:', error);
    res.status(500).json({ error: 'Error al confirmar suscripción' });
  }
};

const unsubscribe = async (req, res) => {
  try {
    const { email } = req.body;

    await db.run('UPDATE suscriptores SET activo = 0 WHERE email = ?', [email]);

    // Notificar a n8n
    await sendToN8N({
      email,
      action: 'unsubscribe'
    });

    res.json({ message: 'Desuscripción exitosa' });
  } catch (error) {
    console.error('Error en desuscripción:', error);
    res.status(500).json({ error: 'Error al procesar desuscripción' });
  }
};

const getSubscribers = async (req, res) => {
  try {
    const subscribers = await db.all(
      'SELECT id, email, nombre, activo, confirmado, created_at FROM suscriptores ORDER BY created_at DESC'
    );
    res.json(subscribers);
  } catch (error) {
    console.error('Error obteniendo suscriptores:', error);
    res.status(500).json({ error: 'Error al obtener suscriptores' });
  }
};

// Función auxiliar para enviar a n8n
async function sendToN8N(data) {
  const webhookUrl = process.env.N8N_WEBHOOK_URL;

  if (!webhookUrl || webhookUrl === 'https://your-n8n-instance.com/webhook/newsletter-subscription') {
    console.warn('⚠️  n8n webhook no configurado. Datos que se enviarían:', data);
    return;
  }

  try {
    await axios.post(webhookUrl, data, {
      headers: { 'Content-Type': 'application/json' },
      timeout: 5000
    });
    console.log('✓ Datos enviados a n8n');
  } catch (error) {
    console.error('Error enviando a n8n:', error.message);
    // No lanzar error para no bloquear la suscripción
  }
}

module.exports = {
  subscribe,
  confirmSubscription,
  unsubscribe,
  getSubscribers
};
