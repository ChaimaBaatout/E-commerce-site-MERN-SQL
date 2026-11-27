import { useEffect, useState } from 'react';
import api, { errMsg, price } from '../api';
import { STATUS } from './Orders';

const empty = { name: '', description: '', price: '', stock: '', image: '', categoryId: '' };

export default function Admin() {
  const [tab, setTab] = useState('products');
  return (
    <>
      <h1>Administration</h1>
      <div className="tabs">
        <button className={tab === 'products' ? '' : 'secondary'} onClick={() => setTab('products')}>Produits</button>
        <button className={tab === 'orders' ? '' : 'secondary'} onClick={() => setTab('orders')}>Commandes</button>
      </div>
      {tab === 'products' ? <ProductsAdmin /> : <OrdersAdmin />}
    </>
  );
}

function ProductsAdmin() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');

  const load = () => api.get('/products').then((res) => setProducts(res.data));
  useEffect(() => {
    load();
    api.get('/products/categories').then((res) => setCategories(res.data));
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editId) await api.put(`/products/${editId}`, form);
      else await api.post('/products', form);
      setForm(empty);
      setEditId(null);
      load();
    } catch (err) {
      setError(errMsg(err));
    }
  };

  const edit = (p) => {
    setEditId(p.id);
    setForm({ name: p.name, description: p.description || '', price: p.price, stock: p.stock, image: p.image || '', categoryId: p.categoryId || '' });
  };

  const del = async (id) => {
    if (!confirm('Supprimer ce produit ?')) return;
    await api.delete(`/products/${id}`);
    load();
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <>
      <form className="form wide" onSubmit={submit}>
        <h2>{editId ? `Modifier le produit #${editId}` : 'Nouveau produit'}</h2>
        <div className="form-grid">
          <label>Nom<input required value={form.name} onChange={set('name')} /></label>
          <label>Prix<input required type="number" step="0.01" min="0" value={form.price} onChange={set('price')} /></label>
          <label>Stock<input type="number" min="0" value={form.stock} onChange={set('stock')} /></label>
          <label>Catégorie
            <select value={form.categoryId} onChange={set('categoryId')}>
              <option value="">—</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <label className="full">URL de l'image<input value={form.image} onChange={set('image')} /></label>
          <label className="full">Description<textarea rows="3" value={form.description} onChange={set('description')} /></label>
        </div>
        {error && <p className="error">{error}</p>}
        <div className="row">
          <button>{editId ? 'Enregistrer' : 'Ajouter'}</button>
          {editId && <button type="button" className="secondary" onClick={() => { setEditId(null); setForm(empty); }}>Annuler</button>}
        </div>
      </form>

      <table className="table">
        <thead><tr><th>#</th><th>Nom</th><th>Catégorie</th><th>Prix</th><th>Stock</th><th></th></tr></thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id}>
              <td>{p.id}</td><td>{p.name}</td><td>{p.Category?.name}</td><td>{price(p.price)}</td><td>{p.stock}</td>
              <td className="row">
                <button className="secondary" onClick={() => edit(p)}>Modifier</button>
                <button className="danger" onClick={() => del(p.id)}>Supprimer</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

function OrdersAdmin() {
  const [orders, setOrders] = useState([]);
  const load = () => api.get('/orders').then((res) => setOrders(res.data));
  useEffect(() => { load(); }, []);

  const changeStatus = async (id, status) => {
    await api.put(`/orders/${id}/status`, { status });
    load();
  };

  return (
    <table className="table">
      <thead><tr><th>#</th><th>Client</th><th>Date</th><th>Articles</th><th>Total</th><th>Statut</th></tr></thead>
      <tbody>
        {orders.map((o) => (
          <tr key={o.id}>
            <td>{o.id}</td>
            <td>{o.User?.name}<br /><small className="muted">{o.phone} — {o.city}</small></td>
            <td>{new Date(o.createdAt).toLocaleDateString('fr-FR')}</td>
            <td>{o.items.map((i) => `${i.Product?.name ?? '?'} ×${i.quantity}`).join(', ')}</td>
            <td>{price(o.total)}</td>
            <td>
              <select value={o.status} onChange={(e) => changeStatus(o.id, e.target.value)}>
                {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
