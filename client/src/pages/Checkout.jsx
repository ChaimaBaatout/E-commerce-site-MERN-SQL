import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import api, { errMsg, price } from '../api';
import { useCart } from '../context/CartContext';

export default function Checkout() {
  const { items, total, clear } = useCart();
  const navigate = useNavigate();
  const [form, setForm] = useState({ address: '', city: '', phone: '' });
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  if (items.length === 0) return <Navigate to="/cart" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setSending(true);
    try {
      await api.post('/orders', {
        ...form,
        items: items.map((i) => ({ productId: i.id, quantity: i.qty })),
      });
      clear();
      navigate('/orders');
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setSending(false);
    }
  };

  const field = (name, label) => (
    <label>
      {label}
      <input required value={form[name]} onChange={(e) => setForm({ ...form, [name]: e.target.value })} />
    </label>
  );

  return (
    <form className="form" onSubmit={submit}>
      <h1>Livraison</h1>
      {field('address', 'Adresse')}
      {field('city', 'Ville')}
      {field('phone', 'Téléphone')}
      <p>Total à payer à la livraison : <strong>{price(total)}</strong></p>
      {error && <p className="error">{error}</p>}
      <button disabled={sending}>{sending ? 'Envoi…' : 'Confirmer la commande'}</button>
    </form>
  );
}
