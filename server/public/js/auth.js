// Gestion de la session : l'utilisateur et son token sont gardés dans le localStorage
import { api } from './api.js';

export function getUser() {
  return JSON.parse(localStorage.getItem('user') || 'null');
}

function saveSession({ user, token }) {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
}

export async function login(email, password) {
  saveSession(await api('/auth/login', { method: 'POST', body: { email, password } }));
}

export async function register(name, email, password) {
  saveSession(await api('/auth/register', { method: 'POST', body: { name, email, password } }));
}

export function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  location.href = 'index.html';
}

// À appeler en haut d'une page protégée : redirige vers la connexion si besoin
export function requireAuth({ admin = false } = {}) {
  const user = getUser();
  if (!user) {
    const from = location.pathname.split('/').pop() + location.search;
    location.href = `login.html?from=${encodeURIComponent(from)}`;
    return null;
  }
  if (admin && !user.isAdmin) {
    location.href = 'index.html';
    return null;
  }
  return user;
}
