import { X, Star, ShoppingBag } from 'lucide-react';
import { useSelector } from 'react-redux';
import { selectCurrency } from '../features/preferences/preferencesSlice';
import { formatCurrency } from '../utils/formatPrice';

export default function ProductDetailModal({ product, onClose, onAddToCart }) {
  const currency = useSelector(selectCurrency);
  if (!product) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close modal">
          <X size={20} />
        </button>

        <div className="modal-body">
          <div className="modal-image-wrap">
            <img src={product.image} alt={product.title} />
          </div>

          <div className="modal-info">
            <span className="product-cat-badge">{product.category}</span>
            <h2>{product.title}</h2>
            <div className="modal-rating">
              <Star size={16} fill="#f59e0b" color="#f59e0b" />
              <span>
                <strong>{product.rating?.rate ?? '4.0'}</strong> ({product.rating?.count ?? 0} reviews)
              </span>
            </div>
            <p className="modal-desc">{product.description}</p>
            <div className="modal-price">{formatCurrency(product.price, currency)}</div>
            <div className="modal-actions">
              <button
                type="button"
                className="primary-btn"
                onClick={() => {
                  onAddToCart(product);
                  onClose();
                }}
              >
                <ShoppingBag size={17} />
                <span>Add to Cart</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
