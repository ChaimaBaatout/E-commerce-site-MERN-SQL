import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { price } from '../api';

export default function Cart() {
  const { items, setQty, remove, total } = useCart();
  const navigate = useNavigate();

  if (items.length === 0)
    return <p>Votre panier est vide. <Link to="/">Voir les produits</Link></p>;

  return (
    <>
      <h1>Panier</h1>
      <table className="table">
        <thead>
          <tr><th>Produit</th><th>Prix</th><th>Quantité</th><th>Sous-total</th><th></th></tr>
        </thead>
        <tbody>
          {items.map((i) => (
            <tr key={i.id}>
              <td className="row"><img src={i.image} alt="" className="thumb" /> {i.name}</td>
              <td>{price(i.price)}</td>
              <td>
                <input type="number" min="1" max={i.stock} value={i.qty} style={{ width: 70 }}
                  onChange={(e) => setQty(i.id, Math.max(1, Math.min(i.stock, Number(e.target.value))))} />
              </td>
              <td>{price(i.price * i.qty)}</td>
              <td><button className="danger" onClick={() => remove(i.id)}>✕</button></td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="summary">
        <h2>Total : {price(total)}</h2>
        <button onClick={() => navigate('/checkout')}>Passer la commande</button>
      </div>
    </>
  );
}
