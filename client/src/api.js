import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

// Ajoute automatiquement le token JWT à chaque requête
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const errMsg = (err) => err.response?.data?.message || 'Une erreur est survenue';
export const price = (n) => `${Number(n).toFixed(2)} DT`;

export default api;
