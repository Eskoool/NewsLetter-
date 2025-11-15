// Panel de Administrador
let editingPostId = null;

// Verificar autenticación de admin
async function checkAdminAuth() {
  const token = localStorage.getItem('token');
  if (!token) {
    window.location.href = '/';
    return;
  }

  try {
    const user = await AuthAPI.getProfile();
    if (!user.es_admin) {
      alert('No tienes permisos de administrador');
      window.location.href = '/';
      return;
    }

    loadStats();
    loadPosts();
  } catch (error) {
    console.error('Error verificando autenticación:', error);
    window.location.href = '/';
  }
}

// Cargar estadísticas
async function loadStats() {
  try {
    const [posts, subscribers] = await Promise.all([
      PostsAPI.getAll(1, 1000),
      SubscriptionsAPI.getAll()
    ]);

    document.getElementById('totalPosts').textContent = posts.posts.length;
    document.getElementById('totalSubscribers').textContent = subscribers.filter(s => s.activo).length;

    const totalComments = posts.posts.reduce((sum, post) => sum + (post.total_comentarios || 0), 0);
    const totalViews = posts.posts.reduce((sum, post) => sum + (post.vistas || 0), 0);

    document.getElementById('totalComments').textContent = totalComments;
    document.getElementById('totalViews').textContent = totalViews;
  } catch (error) {
    console.error('Error cargando estadísticas:', error);
  }
}

// Cambiar de tab
function switchTab(tabName) {
  // Actualizar tabs
  document.querySelectorAll('.admin-tab').forEach(tab => tab.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));

  event.target.classList.add('active');
  document.getElementById(`${tabName}-tab`).classList.add('active');

  // Cargar datos según el tab
  if (tabName === 'posts') {
    loadPosts();
  } else if (tabName === 'subscribers') {
    loadSubscribers();
  } else if (tabName === 'new-post') {
    resetForm();
  }
}

// Cargar publicaciones
async function loadPosts() {
  const tbody = document.getElementById('postsTableBody');

  try {
    const response = await PostsAPI.getAll(1, 100);
    const posts = response.posts;

    if (posts.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">No hay publicaciones</td></tr>';
      return;
    }

    tbody.innerHTML = posts.map(post => `
      <tr>
        <td><strong>${post.titulo}</strong></td>
        <td>${post.autor_nombre || 'Anónimo'}</td>
        <td>
          <span class="status-badge ${post.publicado ? 'status-published' : 'status-draft'}">
            ${post.publicado ? 'Publicado' : 'Borrador'}
          </span>
        </td>
        <td>${post.vistas || 0}</td>
        <td>${formatDate(post.created_at)}</td>
        <td>
          <div class="action-buttons">
            <button class="btn btn-outline btn-sm" onclick="editPost(${post.id})">
              Editar
            </button>
            <button class="btn btn-danger btn-sm" onclick="deletePost(${post.id}, '${post.titulo.replace(/'/g, "\\'")}')">
              Eliminar
            </button>
          </div>
        </td>
      </tr>
    `).join('');
  } catch (error) {
    console.error('Error cargando publicaciones:', error);
    tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: red;">Error cargando publicaciones</td></tr>';
  }
}

// Cargar suscriptores
async function loadSubscribers() {
  const tbody = document.getElementById('subscribersTableBody');

  try {
    const subscribers = await SubscriptionsAPI.getAll();

    if (subscribers.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">No hay suscriptores</td></tr>';
      return;
    }

    tbody.innerHTML = subscribers.map(sub => `
      <tr>
        <td>${sub.email}</td>
        <td>${sub.nombre}</td>
        <td>
          <span class="status-badge ${sub.activo ? 'status-published' : 'status-draft'}">
            ${sub.activo ? 'Activo' : 'Inactivo'}
          </span>
        </td>
        <td>${sub.confirmado ? '✓ Confirmado' : '✗ Pendiente'}</td>
        <td>${formatDate(sub.created_at)}</td>
      </tr>
    `).join('');
  } catch (error) {
    console.error('Error cargando suscriptores:', error);
    tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: red;">Error cargando suscriptores</td></tr>';
  }
}

// Manejar envío de formulario
document.getElementById('postForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();

  const postId = document.getElementById('postId').value;
  const titulo = document.getElementById('postTitle').value;
  const contenido = document.getElementById('postContent').innerText;
  const resumen = document.getElementById('postResumen').value;
  const tipo_contenido = document.getElementById('postType').value;
  const media_url = document.getElementById('mediaUrl').value;
  const publicado = document.getElementById('postPublished').checked ? 1 : 0;

  const alertDiv = document.getElementById('editorAlert');

  if (!titulo || !contenido) {
    showAlert(alertDiv, 'Título y contenido son requeridos', 'error');
    return;
  }

  const postData = {
    titulo,
    contenido,
    resumen,
    tipo_contenido,
    media_url,
    thumbnail_url: media_url,
    publicado
  };

  try {
    if (postId) {
      await PostsAPI.update(postId, postData);
      showAlert(alertDiv, 'Publicación actualizada exitosamente', 'success');
    } else {
      await PostsAPI.create(postData);
      showAlert(alertDiv, 'Publicación creada exitosamente', 'success');
    }

    setTimeout(() => {
      resetForm();
      switchTab('posts');
      loadStats();
    }, 1500);
  } catch (error) {
    showAlert(alertDiv, 'Error: ' + error.message, 'error');
  }
});

// Editar publicación
async function editPost(id) {
  try {
    const post = await PostsAPI.getById(id);

    document.getElementById('postId').value = post.id;
    document.getElementById('postTitle').value = post.titulo;
    document.getElementById('postContent').innerText = post.contenido;
    document.getElementById('postResumen').value = post.resumen || '';
    document.getElementById('postType').value = post.tipo_contenido || 'text';
    document.getElementById('mediaUrl').value = post.media_url || '';
    document.getElementById('postPublished').checked = post.publicado === 1;

    document.getElementById('editorTitle').textContent = 'Editar Publicación';

    // Mostrar sección de media si aplica
    if (post.tipo_contenido !== 'text') {
      document.getElementById('mediaSection').style.display = 'block';
      if (post.media_url) {
        previewMedia();
      }
    }

    // Cambiar a tab de edición
    document.querySelectorAll('.admin-tab').forEach(tab => tab.classList.remove('active'));
    document.querySelector('.admin-tab:nth-child(3)').classList.add('active');

    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    document.getElementById('new-post-tab').classList.add('active');
  } catch (error) {
    alert('Error cargando publicación: ' + error.message);
  }
}

// Eliminar publicación
async function deletePost(id, titulo) {
  if (!confirm(`¿Estás seguro de eliminar "${titulo}"?`)) {
    return;
  }

  try {
    await PostsAPI.delete(id);
    alert('Publicación eliminada exitosamente');
    loadPosts();
    loadStats();
  } catch (error) {
    alert('Error eliminando publicación: ' + error.message);
  }
}

// Resetear formulario
function resetForm() {
  document.getElementById('postForm').reset();
  document.getElementById('postId').value = '';
  document.getElementById('postContent').innerText = '';
  document.getElementById('editorTitle').textContent = 'Nueva Publicación';
  document.getElementById('mediaSection').style.display = 'none';
  document.getElementById('mediaPreview').style.display = 'none';

  const alertDiv = document.getElementById('editorAlert');
  alertDiv.classList.remove('show');
}

// Manejo del tipo de contenido
document.getElementById('postType')?.addEventListener('change', (e) => {
  const mediaSection = document.getElementById('mediaSection');
  if (e.target.value !== 'text') {
    mediaSection.style.display = 'block';
  } else {
    mediaSection.style.display = 'none';
  }
});

// Preview de media
document.getElementById('mediaUrl')?.addEventListener('input', debounce(previewMedia, 500));

function previewMedia() {
  const url = document.getElementById('mediaUrl').value;
  const type = document.getElementById('postType').value;
  const preview = document.getElementById('mediaPreview');

  if (!url) {
    preview.style.display = 'none';
    return;
  }

  preview.style.display = 'block';

  if (type === 'image') {
    preview.innerHTML = `<img src="${url}" alt="Preview" onerror="this.parentElement.innerHTML='<p>Error cargando imagen</p>'">`;
  } else if (type === 'video') {
    preview.innerHTML = `<video src="${url}" controls onerror="this.parentElement.innerHTML='<p>Error cargando video</p>'"></video>`;
  }
}

// Funciones del editor
function formatText(command) {
  document.execCommand(command, false, null);
}

function insertHeading() {
  const text = prompt('Texto del encabezado:');
  if (text) {
    document.execCommand('insertHTML', false, `<h2>${text}</h2>`);
  }
}

function insertList() {
  document.execCommand('insertUnorderedList');
}

function insertLink() {
  const url = prompt('URL del enlace:');
  if (url) {
    document.execCommand('createLink', false, url);
  }
}

// Logout
document.getElementById('logoutBtn')?.addEventListener('click', () => {
  localStorage.removeItem('token');
  window.location.href = '/';
});

// Inicializar
document.addEventListener('DOMContentLoaded', checkAdminAuth);
