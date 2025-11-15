// Manejo de autenticación
let currentUser = null;

// Verificar si hay sesión activa
async function checkAuth() {
  const token = localStorage.getItem('token');
  if (!token) {
    updateUIForGuest();
    return;
  }

  try {
    const user = await AuthAPI.getProfile();
    currentUser = user;
    updateUIForUser(user);
  } catch (error) {
    console.error('Error verificando autenticación:', error);
    logout();
  }
}

// Actualizar UI para usuario autenticado
function updateUIForUser(user) {
  const navCta = document.getElementById('navCta');
  const userMenu = document.getElementById('userMenu');
  const userName = document.getElementById('userName');
  const adminPanelBtn = document.getElementById('adminPanelBtn');

  navCta.classList.add('hidden');
  userMenu.classList.remove('hidden');
  userName.textContent = `Hola, ${user.nombre}`;

  if (user.es_admin) {
    adminPanelBtn.style.display = 'inline-flex';
  }
}

// Actualizar UI para invitado
function updateUIForGuest() {
  const navCta = document.getElementById('navCta');
  const userMenu = document.getElementById('userMenu');

  navCta.classList.remove('hidden');
  userMenu.classList.add('hidden');
}

// Login
document.getElementById('loginForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();

  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;
  const alertDiv = document.getElementById('loginAlert');

  try {
    const response = await AuthAPI.login(email, password);
    localStorage.setItem('token', response.token);
    currentUser = response.user;

    showAlert(alertDiv, 'Login exitoso', 'success');

    setTimeout(() => {
      closeModal('loginModal');
      updateUIForUser(response.user);
      location.reload();
    }, 1000);
  } catch (error) {
    showAlert(alertDiv, error.message, 'error');
  }
});

// Registro
document.getElementById('registerForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();

  const nombre = document.getElementById('regName').value;
  const email = document.getElementById('regEmail').value;
  const password = document.getElementById('regPassword').value;
  const alertDiv = document.getElementById('registerAlert');

  try {
    const response = await AuthAPI.register(email, password, nombre);
    localStorage.setItem('token', response.token);
    currentUser = response.user;

    showAlert(alertDiv, 'Registro exitoso', 'success');

    setTimeout(() => {
      closeModal('registerModal');
      updateUIForUser(response.user);
      location.reload();
    }, 1000);
  } catch (error) {
    showAlert(alertDiv, error.message, 'error');
  }
});

// Logout
document.getElementById('logoutBtn')?.addEventListener('click', () => {
  logout();
});

function logout() {
  localStorage.removeItem('token');
  currentUser = null;
  updateUIForGuest();
  location.reload();
}

// Botones de modal
document.getElementById('loginBtn')?.addEventListener('click', () => {
  openModal('loginModal');
});

document.getElementById('registerBtn')?.addEventListener('click', () => {
  openModal('registerModal');
});

document.getElementById('switchToRegister')?.addEventListener('click', (e) => {
  e.preventDefault();
  closeModal('loginModal');
  openModal('registerModal');
});

document.getElementById('switchToLogin')?.addEventListener('click', (e) => {
  e.preventDefault();
  closeModal('registerModal');
  openModal('loginModal');
});

// Redirigir a panel admin
document.getElementById('adminPanelBtn')?.addEventListener('click', () => {
  window.location.href = '/admin';
});

// Inicializar autenticación al cargar
document.addEventListener('DOMContentLoaded', checkAuth);
