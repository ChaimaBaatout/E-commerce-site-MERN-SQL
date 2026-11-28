// Page de validation de commande (réservée aux utilisateurs connectés)
import { api, price } from '../api.js';
import { requireAuth } from '../auth.js';
import { getCart, cartTotal, clearCart } from '../cart.js';

requireAuth();
if (getCart().length === 0) location.href = 'cart.html';

const form = document.getElementById('checkout-form');
const error = document.getElementById('error');
const button = document.getElementById('submit-btn');

document.getElementById('total').textContent = price(cartTotal());

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  error.textContent = '';
  button.disabled = true;
  button.textContent = 'Envoi…';

  const data = Object.fromEntries(new FormData(form)); // { address, city, phone }
  try {
    await api('/orders', {
      method: 'POST',
      body: {
        ...data,
        items: getCart().map((i) => ({ productId: i.id, quantity: i.qty })),
      },
    });
    clearCart();
    location.href = 'orders.html';
  } catch (err) {
    error.textContent = err.message;
    button.disabled = false;
    button.textContent = 'Confirmer la commande';
  }
});
