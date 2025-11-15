// Cliente API centralizado
const API_BASE = window.location.origin + '/api';

class API {
  static async request(endpoint, options = {}) {
    const token = localStorage.getItem('token');

    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      ...options
    };

    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(`${API_BASE}${endpoint}`, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Error en la petición');
      }

      return data;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  static get(endpoint) {
    return this.request(endpoint, { method: 'GET' });
  }

  static post(endpoint, body) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(body)
    });
  }

  static put(endpoint, body) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(body)
    });
  }

  static delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' });
  }
}

// API de autenticación
const AuthAPI = {
  login: (email, password) => API.post('/auth/login', { email, password }),
  register: (email, password, nombre) => API.post('/auth/register', { email, password, nombre }),
  getProfile: () => API.get('/auth/profile')
};

// API de publicaciones
const PostsAPI = {
  getAll: (page = 1, limit = 10) => API.get(`/posts?page=${page}&limit=${limit}`),
  getById: (id) => API.get(`/posts/${id}`),
  create: (post) => API.post('/posts', post),
  update: (id, post) => API.put(`/posts/${id}`, post),
  delete: (id) => API.delete(`/posts/${id}`)
};

// API de comentarios
const CommentsAPI = {
  getByPost: (postId) => API.get(`/comments/post/${postId}`),
  create: (postId, contenido) => API.post(`/comments/post/${postId}`, { contenido }),
  delete: (id) => API.delete(`/comments/${id}`)
};

// API de votos
const VotesAPI = {
  vote: (postId, tipo) => API.post(`/votes/post/${postId}`, { tipo }),
  getByPost: (postId) => API.get(`/votes/post/${postId}`)
};

// API de suscripciones
const SubscriptionsAPI = {
  subscribe: (email, nombre) => API.post('/subscriptions/subscribe', { email, nombre }),
  confirm: (token) => API.post('/subscriptions/confirm', { token }),
  unsubscribe: (email) => API.post('/subscriptions/unsubscribe', { email }),
  getAll: () => API.get('/subscriptions')
};
