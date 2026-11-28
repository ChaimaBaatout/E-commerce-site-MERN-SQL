// Historique des commandes de l'utilisateur connecté
import { api, price, esc, STATUS } from '../api.js';
import { requireAuth } from '../auth.js';

const message = document.getElementById('message');

if (requireAuth()) {
  try {
    const orders = await api('/orders/mine');
    message.textContent = orders.length ? '' : "Vous n'avez pas encore de commande.";
    document.getElementById('orders').innerHTML = orders.map(orderCard).join('');
  } catch (err) {
    message.textContent = err.message;
  }
}

function orderCard(o) {
  const items = o.items
    .map((it) => `<li>${esc(it.Product?.name ?? 'Produit supprimé')} × ${it.quantity} — ${price(it.price * it.quantity)}</li>`)
    .join('');
  return `
    <div class="order">
      <div class="row">
        <strong>Commande #${o.id}</strong>
        <span class="status ${o.status}">${STATUS[o.status]}</span>
      </div>
      <small class="muted">${new Date(o.createdAt).toLocaleString('fr-FR')} — ${esc(o.address)}, ${esc(o.city)}</small>
      <ul>${items}</ul>
      <strong>Total : ${price(o.total)}</strong>
    </div>`;
}
