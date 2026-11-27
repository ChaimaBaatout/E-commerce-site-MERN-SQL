// Affiche la barre de navigation commune dans <header id="navbar"></header>
import { esc } from './api.js';
import { getUser, logout } from './auth.js';
import { cartCount } from './cart.js';

const user = getUser();
const current = location.pathname.split('/').pop() || 'index.html';
const link = (href, label) => `<a href="${href}" class="${current === href ? 'active' : ''}">${label}</a>`;

document.getElementById('navbar').innerHTML = `
  <div class="container nav-inner">
    <a href="index.html" class="logo">MaBoutique</a>
    <nav>
      ${link('index.html', 'Produits')}
      ${link('cart.html', `Panier <span class="badge" id="cart-count">${cartCount()}</span>`)}
      ${
        user
          ? `${link('orders.html', 'Mes commandes')}
             ${user.isAdmin ? link('admin.html', 'Admin') : ''}
             <button class="link" id="logout-btn">Déconnexion (${esc(user.name)})</button>`
          : `${link('login.html', 'Connexion')} ${link('register.html', 'Inscription')}`
      }
    </nav>
  </div>`;

document.getElementById('logout-btn')?.addEventListener('click', logout);
