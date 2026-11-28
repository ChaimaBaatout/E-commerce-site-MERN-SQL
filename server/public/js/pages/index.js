// Page d'accueil : liste des produits, recherche et filtre par catégorie
import { api, price, esc, PLACEHOLDER } from '../api.js';
import { addToCart } from '../cart.js';

const searchInput = document.getElementById('search');
const categorySelect = document.getElementById('category');
const grid = document.getElementById('products');
const message = document.getElementById('message');

let products = [];

async function loadCategories() {
  const categories = await api('/products/categories');
  categorySelect.innerHTML += categories
    .map((c) => `<option value="${c.id}">${esc(c.name)}</option>`)
    .join('');
}

async function loadProducts() {
  const params = new URLSearchParams();
  if (searchInput.value) params.set('search', searchInput.value);
  if (categorySelect.value) params.set('category', categorySelect.value);

  try {
    products = await api(`/products?${params}`);
    message.textContent = products.length ? '' : 'Aucun produit trouvé.';
    grid.innerHTML = products.map(productCard).join('');
  } catch (err) {
    message.textContent = err.message;
  }
}

function productCard(p) {
  const outOfStock = p.stock < 1;
  return `
    <div class="card">
      <a href="product.html?id=${p.id}"><img src="${esc(p.image || PLACEHOLDER)}" alt="${esc(p.name)}" /></a>
      <div class="card-body">
        <small class="muted">${esc(p.Category?.name)}</small>
        <a href="product.html?id=${p.id}"><h3>${esc(p.name)}</h3></a>
        <div class="row">
          <strong>${price(p.price)}</strong>
          <button data-id="${p.id}" ${outOfStock ? 'disabled' : ''}>${outOfStock ? 'Rupture' : 'Ajouter'}</button>
        </div>
      </div>
    </div>`;
}

// Un seul écouteur pour tous les boutons "Ajouter" (délégation d'événement)
grid.addEventListener('click', (e) => {
  const id = e.target.dataset.id;
  if (!id) return;
  addToCart(products.find((p) => p.id === Number(id)));
  e.target.textContent = 'Ajouté ✓';
  setTimeout(() => (e.target.textContent = 'Ajouter'), 1000);
});

// Recherche avec un petit délai pour ne pas appeler l'API à chaque touche
let timer;
searchInput.addEventListener('input', () => {
  clearTimeout(timer);
  timer = setTimeout(loadProducts, 300);
});
categorySelect.addEventListener('change', loadProducts);

loadCategories();
loadProducts();
