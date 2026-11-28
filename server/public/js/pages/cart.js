// Page panier : modifier les quantités, supprimer des articles
import { price, esc } from '../api.js';
import { getCart, setQty, removeFromCart, cartTotal } from '../cart.js';

const body = document.getElementById('cart-body');

function render() {
  const items = getCart();
  document.getElementById('empty').classList.toggle('hidden', items.length > 0);
  document.getElementById('cart').classList.toggle('hidden', items.length === 0);

  body.innerHTML = items
    .map(
      (i) => `
      <tr>
        <td><div class="row" style="justify-content:flex-start">
          <img src="${esc(i.image)}" alt="" class="thumb" /> ${esc(i.name)}
        </div></td>
        <td>${price(i.price)}</td>
        <td><input type="number" min="1" max="${i.stock}" value="${i.qty}" data-qty="${i.id}" style="width:70px" /></td>
        <td>${price(i.price * i.qty)}</td>
        <td><button class="danger" data-remove="${i.id}">✕</button></td>
      </tr>`
    )
    .join('');
  document.getElementById('total').textContent = price(cartTotal());
}

body.addEventListener('change', (e) => {
  const id = Number(e.target.dataset.qty);
  if (!id) return;
  const max = Number(e.target.max);
  setQty(id, Math.max(1, Math.min(max, Number(e.target.value))));
  render();
});

body.addEventListener('click', (e) => {
  const id = Number(e.target.dataset.remove);
  if (!id) return;
  removeFromCart(id);
  render();
});

render();
