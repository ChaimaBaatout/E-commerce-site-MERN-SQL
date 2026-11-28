// Panier stocké dans le localStorage du navigateur
// Chaque article : { id, name, price, image, stock, qty }

export function getCart() {
  return JSON.parse(localStorage.getItem('cart') || '[]');
}

function saveCart(items) {
  localStorage.setItem('cart', JSON.stringify(items));
  // Met à jour le compteur du panier dans la barre de navigation
  const badge = document.getElementById('cart-count');
  if (badge) badge.textContent = cartCount();
}

export function addToCart(product, qty = 1) {
  const items = getCart();
  const found = items.find((i) => i.id === product.id);
  if (found) {
    found.qty = Math.min(found.qty + qty, product.stock);
  } else {
    items.push({
      id: product.id,
      name: product.name,
      price: Number(product.price),
      image: product.image,
      stock: product.stock,
      qty,
    });
  }
  saveCart(items);
}

export function setQty(id, qty) {
  saveCart(getCart().map((i) => (i.id === id ? { ...i, qty } : i)));
}

export function removeFromCart(id) {
  saveCart(getCart().filter((i) => i.id !== id));
}

export function clearCart() {
  saveCart([]);
}

export const cartCount = () => getCart().reduce((s, i) => s + i.qty, 0);
export const cartTotal = () => getCart().reduce((s, i) => s + i.qty * i.price, 0);
