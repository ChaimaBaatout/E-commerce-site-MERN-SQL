import { param } from '../api.js';
import { login } from '../auth.js';

const form = document.getElementById('login-form');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const { email, password } = Object.fromEntries(new FormData(form));
  try {
    await login(email, password);
    // Retour à la page demandée avant la connexion (uniquement une page du site)
    const from = param('from');
    location.href = from && /^[\w-]+\.html/.test(from) ? from : 'index.html';
  } catch (err) {
    document.getElementById('error').textContent = err.message;
  }
});
