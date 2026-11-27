import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { price } from '../api';

export default function ProductCard({ product }) {
  const { add } = useCart();
  return (
    <div className="card">
      <Link to={`/product/${product.id}`}>
        <img src={product.image || 'https://placehold.co/600x400?text=Produit'} alt={product.name} />
      </Link>
      <div className="card-body">
        <small className="muted">{product.Category?.name}</small>
        <Link to={`/product/${product.id}`}><h3>{product.name}</h3></Link>
        <div className="row">
          <strong>{price(product.price)}</strong>
          <button disabled={product.stock < 1} onClick={() => add(product)}>
            {product.stock < 1 ? 'Rupture' : 'Ajouter'}
          </button>
        </div>
      </div>
    </div>
  );
}
