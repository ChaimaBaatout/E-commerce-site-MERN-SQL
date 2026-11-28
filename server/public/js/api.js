// Fonctions utilitaires partagées par toutes les pages

// Appelle l'API du serveur et renvoie la réponse JSON.
// Ajoute automatiquement le token JWT s'il existe.
export async function api(path, { method = 'GET', body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const token = localStorage.getItem('token');
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`/api${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Une erreur est survenue');
  return data;
}

// Formate un prix : 149.9 -> "149.90 DT"
export const price = (n) => `${Number(n).toFixed(2)} DT`;

// Échappe le texte avant de l'insérer dans du HTML (protection contre les failles XSS)
export function esc(value) {
  const div = document.createElement('div');
  div.textContent = value ?? '';
  return div.innerHTML;
}

// Lit un paramètre de l'URL : product.html?id=3 -> param('id') === '3'
export const param = (name) => new URLSearchParams(location.search).get(name);

export const PLACEHOLDER = 'https://placehold.co/600x400?text=Produit';

export const STATUS = {
  en_attente: 'En attente',
  payee: 'Payée',
  expediee: 'Expédiée',
  livree: 'Livrée',
  annulee: 'Annulée',
};
