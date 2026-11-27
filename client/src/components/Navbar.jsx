import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();

  return (
    <header className="navbar">
      <div className="container nav-inner">
        <Link to="/" className="logo">MaBoutique</Link>
        <nav>
          <NavLink to="/">Produits</NavLink>
          <NavLink to="/cart">Panier <span className="badge">{count}</span></NavLink>
          {user ? (
            <>
              <NavLink to="/orders">Mes commandes</NavLink>
              {user.isAdmin && <NavLink to="/admin">Admin</NavLink>}
              <button className="link" onClick={logout}>Déconnexion ({user.name})</button>
            </>
          ) : (
            <>
              <NavLink to="/login">Connexion</NavLink>
              <NavLink to="/register">Inscription</NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
