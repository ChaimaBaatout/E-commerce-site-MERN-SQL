import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api, { price, errMsg } from '../api';
import { useCart } from '../context/CartContext';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { add } = useCart();
  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/products/${id}`).then((res) => setProduct(res.data)).catch((e) => setError(errMsg(e)));
  }, [id]);

  if (error) return <p className="error">{error}</p>;
  if (!product) return <p>Chargement…</p>;

  return (
    <div className="detail">
      <img src={product.image || 'https://placehold.co/600x400?text=Produit'} alt={product.name} />
      <div>
        <small className="muted">{product.Category?.name}</small>
        <h1>{product.name}</h1>
        <p className="price">{price(product.price)}</p>
        <p>{product.description}</p>
        <p className="muted">{product.stock > 0 ? `${product.stock} en stock` : 'Rupture de stock'}</p>
        {product.stock > 0 && (
          <div className="row">
            <input type="number" min="1" max={product.stock} value={qty}
              onChange={(e) => setQty(Math.max(1, Math.min(product.stock, Number(e.target.value))))} style={{ width: 80 }} />
            <button onClick={() => { add(product, qty); navigate('/cart'); }}>Ajouter au panier</button>
          </div>
        )}
      </div>
    </div>
  );
}
