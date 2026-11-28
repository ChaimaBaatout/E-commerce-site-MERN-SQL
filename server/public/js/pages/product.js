// Page détail d'un produit : product.html?id=3
import { api, price, param, PLACEHOLDER } from '../api.js';
import { addToCart } from '../cart.js';

const $ = (id) => document.getElementById(id);

try {
  const product = await api(`/products/${param('id')}`);

  document.title = `${product.name} – MaBoutique`;
  $('image').src = product.image || PLACEHOLDER;
  $('image').alt = product.name;
  $('category').textContent = product.Category?.name || '';
  $('name').textContent = product.name;
  $('price').textContent = price(product.price);
  $('description').textContent = product.description || '';
  $('stock').textContent = product.stock > 0 ? `${product.stock} en stock` : 'Rupture de stock';
  $('qty').max = product.stock;
  if (product.stock < 1) $('buy').classList.add('hidden');

  $('add-btn').addEventListener('click', () => {
    const qty = Math.max(1, Math.min(product.stock, Number($('qty').value)));
    addToCart(product, qty);
    location.href = 'cart.html';
  });

  $('message').classList.add('hidden');
  $('product').classList.remove('hidden');
} catch (err) {
  $('message').textContent = err.message;
  $('message').classList.add('error');
}
