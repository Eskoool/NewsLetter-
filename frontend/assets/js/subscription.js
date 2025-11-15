// Manejo de suscripciones
document.getElementById('subscriptionForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();

  const nombre = document.getElementById('subName').value;
  const email = document.getElementById('subEmail').value;
  const alertDiv = document.getElementById('subscriptionAlert');

  try {
    const response = await SubscriptionsAPI.subscribe(email, nombre);

    showAlert(alertDiv, response.message, 'success');

    // Limpiar formulario
    document.getElementById('subscriptionForm').reset();

    // Ocultar alerta después de 5 segundos
    setTimeout(() => {
      alertDiv.classList.remove('show');
    }, 5000);
  } catch (error) {
    showAlert(alertDiv, error.message || 'Error al suscribirse', 'error');
  }
});

// Confirmar suscripción (si viene con token en URL)
function checkSubscriptionConfirmation() {
  const urlParams = new URLSearchParams(window.location.search);
  const token = urlParams.get('token');

  if (token) {
    confirmSubscription(token);
  }
}

async function confirmSubscription(token) {
  try {
    const response = await SubscriptionsAPI.confirm(token);
    alert('¡Suscripción confirmada exitosamente! Gracias por unirte a Bits de conocimiento.');
    // Limpiar URL
    window.history.replaceState({}, document.title, window.location.pathname);
  } catch (error) {
    alert('Error confirmando suscripción: ' + error.message);
  }
}

// Verificar confirmación al cargar
document.addEventListener('DOMContentLoaded', checkSubscriptionConfirmation);
