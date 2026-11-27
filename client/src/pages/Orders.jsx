import { useEffect, useState } from 'react';
import api, { price } from '../api';

export const STATUS = {
  en_attente: 'En attente',
  payee: 'Payée',
  expediee: 'Expédiée',
  livree: 'Livrée',
  annulee: 'Annulée',
};

export default function Orders() {
  const [orders, setOrders] = useState(null);

  useEffect(() => {
    api.get('/orders/mine').then((res) => setOrders(res.data));
  }, []);

  if (!orders) return <p>Chargement…</p>;
  if (orders.length === 0) return <p>Vous n'avez pas encore de commande.</p>;

  return (
    <>
      <h1>Mes commandes</h1>
      {orders.map((o) => (
        <div key={o.id} className="order">
          <div className="row">
            <strong>Commande #{o.id}</strong>
            <span className={`status ${o.status}`}>{STATUS[o.status]}</span>
          </div>
          <small className="muted">{new Date(o.createdAt).toLocaleString('fr-FR')} — {o.address}, {o.city}</small>
          <ul>
            {o.items.map((it) => (
              <li key={it.id}>{it.Product?.name ?? 'Produit supprimé'} × {it.quantity} — {price(it.price * it.quantity)}</li>
            ))}
          </ul>
          <strong>Total : {price(o.total)}</strong>
        </div>
      ))}
    </>
  );
}
