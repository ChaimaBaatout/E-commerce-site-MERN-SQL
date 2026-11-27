// Espace administrateur : gestion des produits et des commandes
import { api, price, esc, STATUS } from '../api.js';
import { requireAuth } from '../auth.js';

const $ = (id) => document.getElementById(id);
const form = $('product-form');
let products = [];
let editId = null;

if (requireAuth({ admin: true })) {
  setupTabs();
  loadCategories();
  loadProducts();
}

/* ---------- Onglets ---------- */
function setupTabs() {
  const show = (tab) => {
    $('products-section').classList.toggle('hidden', tab !== 'products');
    $('orders-section').classList.toggle('hidden', tab !== 'orders');
    $('tab-products').classList.toggle('secondary', tab !== 'products');
    $('tab-orders').classList.toggle('secondary', tab !== 'orders');
    if (tab === 'orders') loadOrders();
  };
  $('tab-products').addEventListener('click', () => show('products'));
  $('tab-orders').addEventListener('click', () => show('orders'));
}

/* ---------- Produits ---------- */
async function loadCategories() {
  const categories = await api('/products/categories');
  $('category-select').innerHTML += categories
    .map((c) => `<option value="${c.id}">${esc(c.name)}</option>`)
    .join('');
}

async function loadProducts() {
  products = await api('/products');
  $('products-body').innerHTML = products
    .map(
      (p) => `
      <tr>
        <td>${p.id}</td>
        <td>${esc(p.name)}</td>
        <td>${esc(p.Category?.name)}</td>
        <td>${price(p.price)}</td>
        <td>${p.stock}</td>
        <td><div class="row">
          <button class="secondary" data-edit="${p.id}">Modifier</button>
          <button class="danger" data-delete="${p.id}">Supprimer</button>
        </div></td>
      </tr>`
    )
    .join('');
}

function resetForm() {
  editId = null;
  form.reset();
  $('form-title').textContent = 'Nouveau produit';
  $('save-btn').textContent = 'Ajouter';
  $('cancel-btn').classList.add('hidden');
  $('form-error').textContent = '';
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  try {
    if (editId) await api(`/products/${editId}`, { method: 'PUT', body: data });
    else await api('/products', { method: 'POST', body: data });
    resetForm();
    loadProducts();
  } catch (err) {
    $('form-error').textContent = err.message;
  }
});

$('cancel-btn').addEventListener('click', resetForm);

$('products-body').addEventListener('click', async (e) => {
  const { edit, delete: del } = e.target.dataset;

  if (edit) {
    const p = products.find((x) => x.id === Number(edit));
    editId = p.id;
    for (const field of ['name', 'price', 'stock', 'image', 'description', 'categoryId']) {
      form.elements[field].value = p[field] ?? '';
    }
    $('form-title').textContent = `Modifier le produit #${p.id}`;
    $('save-btn').textContent = 'Enregistrer';
    $('cancel-btn').classList.remove('hidden');
    form.scrollIntoView({ behavior: 'smooth' });
  }

  if (del && confirm('Supprimer ce produit ?')) {
    await api(`/products/${del}`, { method: 'DELETE' });
    loadProducts();
  }
});

/* ---------- Commandes ---------- */
async function loadOrders() {
  const orders = await api('/orders');
  const statusOptions = (current) =>
    Object.entries(STATUS)
      .map(([k, v]) => `<option value="${k}" ${k === current ? 'selected' : ''}>${v}</option>`)
      .join('');

  $('orders-body').innerHTML = orders
    .map(
      (o) => `
      <tr>
        <td>${o.id}</td>
        <td>${esc(o.User?.name)}<br /><small class="muted">${esc(o.phone)} — ${esc(o.city)}</small></td>
        <td>${new Date(o.createdAt).toLocaleDateString('fr-FR')}</td>
        <td>${o.items.map((i) => `${esc(i.Product?.name ?? '?')} ×${i.quantity}`).join(', ')}</td>
        <td>${price(o.total)}</td>
        <td><select data-order="${o.id}">${statusOptions(o.status)}</select></td>
      </tr>`
    )
    .join('');
}

$('orders-body').addEventListener('change', async (e) => {
  const id = e.target.dataset.order;
  if (id) await api(`/orders/${id}/status`, { method: 'PUT', body: { status: e.target.value } });
});
