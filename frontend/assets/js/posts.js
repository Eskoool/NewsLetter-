// Manejo de publicaciones
let currentPage = 1;
const postsPerPage = 10;

// Cargar publicaciones
async function loadPosts(page = 1) {
  const container = document.getElementById('postsContainer');
  const loading = document.getElementById('postsLoading');
  const empty = document.getElementById('postsEmpty');

  loading.style.display = 'block';
  empty.classList.add('hidden');

  try {
    const response = await PostsAPI.getAll(page, postsPerPage);
    const posts = response.posts;

    loading.style.display = 'none';

    if (posts.length === 0) {
      empty.classList.remove('hidden');
      return;
    }

    container.innerHTML = '';

    posts.forEach(post => {
      const postCard = createPostCard(post);
      container.appendChild(postCard);
    });

    currentPage = page;
  } catch (error) {
    console.error('Error cargando publicaciones:', error);
    loading.style.display = 'none';
    empty.classList.remove('hidden');
    empty.innerHTML = '<p>Error cargando publicaciones. Por favor, intenta de nuevo.</p>';
  }
}

// Crear tarjeta de publicación
function createPostCard(post) {
  const card = document.createElement('div');
  card.className = 'post-card fade-in';
  card.onclick = () => viewPost(post.id);

  const thumbnailUrl = post.thumbnail_url || post.media_url || '/assets/images/default-post.jpg';
  const excerpt = post.resumen || post.contenido.substring(0, 150) + '...';

  card.innerHTML = `
    ${post.media_url && post.tipo_contenido === 'image' ? `
      <img src="${post.media_url}" alt="${post.titulo}" class="post-thumbnail">
    ` : `
      <div class="post-thumbnail"></div>
    `}
    <div class="post-content">
      <h3 class="post-title">${post.titulo}</h3>
      <p class="post-excerpt">${excerpt}</p>
      <div class="post-meta">
        <span>Por ${post.autor_nombre || 'Anónimo'}</span>
        <div class="post-stats">
          <span class="stat">
            <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
            </svg>
            ${post.votos_up || 0}
          </span>
          <span class="stat">
            <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24">
              <path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z"/>
            </svg>
            ${post.total_comentarios || 0}
          </span>
        </div>
      </div>
    </div>
  `;

  return card;
}

// Ver detalle de publicación (redirigir a página de detalle)
function viewPost(id) {
  window.location.href = `/pages/post.html?id=${id}`;
}

// Votar en publicación
async function votePost(postId, tipo) {
  if (!currentUser) {
    openModal('loginModal');
    return;
  }

  try {
    await VotesAPI.vote(postId, tipo);
    // Recargar publicaciones o actualizar UI
    loadPosts(currentPage);
  } catch (error) {
    console.error('Error votando:', error);
    alert('Error al votar: ' + error.message);
  }
}

// Compartir en redes sociales
function sharePost(postId, platform) {
  const url = `${window.location.origin}/pages/post.html?id=${postId}`;
  const title = 'Mira esta publicación en Bits de conocimiento';

  let shareUrl = '';

  switch(platform) {
    case 'twitter':
      shareUrl = `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`;
      break;
    case 'facebook':
      shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
      break;
    case 'linkedin':
      shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
      break;
    case 'whatsapp':
      shareUrl = `https://wa.me/?text=${encodeURIComponent(title + ' ' + url)}`;
      break;
  }

  if (shareUrl) {
    window.open(shareUrl, '_blank', 'width=600,height=400');
  }
}

// Cargar publicaciones al inicio
document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('postsContainer')) {
    loadPosts();
  }
});
