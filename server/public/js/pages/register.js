import { register } from '../auth.js';

const form = document.getElementById('register-form');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const { name, email, password } = Object.fromEntries(new FormData(form));
  try {
    await register(name, email, password);
    location.href = 'index.html';
  } catch (err) {
    document.getElementById('error').textContent = err.message;
  }
});
