import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Star, ShoppingBag, Eye, RefreshCw, Database, AlertCircle, PackageX } from 'lucide-react';
import {
  fetchProducts,
  loadFallbackCatalog,
  resetFilters,
  selectAllProducts,
  selectFilteredProducts,
  selectProductsError,
  selectProductsSource,
  selectProductsStatus,
} from '../features/products/productsSlice';
import { addToCart } from '../features/cart/cartSlice';
import { selectCurrency, selectSimulateError, toggleSimulateError } from '../features/preferences/preferencesSlice';
import { formatCurrency } from '../utils/formatPrice';
import ProductFilters from '../components/ProductFilters';
import ProductDetailModal from '../components/ProductDetailModal';

export default function StorePage({ onOpenCart }) {
  const dispatch = useDispatch();
  const status = useSelector(selectProductsStatus);
  const error = useSelector(selectProductsError);
  const source = useSelector(selectProductsSource);
  const allProducts = useSelector(selectAllProducts);
  const filteredProducts = useSelector(selectFilteredProducts);
  const currency = useSelector(selectCurrency);
  const simulateError = useSelector(selectSimulateError);

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [addedId, setAddedId] = useState(null);

  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchProducts());
    }
  }, [status, dispatch]);

  const handleAdd = (product) => {
    dispatch(addToCart(product));
    setAddedId(product.id);
    setTimeout(() => setAddedId(null), 900);
  };

  const handleRetry = () => {
    if (simulateError) {
      dispatch(toggleSimulateError());
      dispatch(fetchProducts({ simulateError: false }));
    } else {
      dispatch(fetchProducts({ simulateError: false }));
    }
  };

  return (
    <div className="page-container">
      <div className="hero-banner">
        <div>
          <span className="hero-eyebrow">Redux Toolkit E-Commerce Storefront</span>
          <h1>Discover Curated Essentials</h1>
          <p>
            Powered by <code>createEntityAdapter</code>, <code>createAsyncThunk</code>, memoized
            selectors, custom analytics middleware, and persistent cart state.
          </p>
        </div>
        <div className="hero-badges">
          <div className="hero-stat">
            <span>API Source</span>
            <strong>{source === 'fallback' ? 'Offline Demo' : 'Fake Store API'}</strong>
          </div>
          <div className="hero-stat">
            <span>Promo Codes</span>
            <strong>SAVE10 • TIU15 • REDUX20</strong>
          </div>
        </div>
      </div>

      <ProductFilters
        totalShown={filteredProducts.length}
        totalAvailable={allProducts.length}
      />

      {status === 'loading' && (
        <div className="product-grid" aria-busy="true">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div key={idx} className="product-card skeleton-card">
              <div className="skeleton-img" />
              <div className="skeleton-line w-40" />
              <div className="skeleton-line w-90" />
              <div className="skeleton-line w-60" />
            </div>
          ))}
        </div>
      )}

      {status === 'failed' && (
        <div className="state-box error-box">
          <AlertCircle size={36} />
          <h3>Could Not Load Products</h3>
          <p>{error}</p>
          <div className="state-actions">
            <button type="button" className="primary-btn" onClick={handleRetry}>
              <RefreshCw size={15} />
              <span>Retry Fake Store API</span>
            </button>
            <button
              type="button"
              className="secondary-btn"
              onClick={() => dispatch(loadFallbackCatalog())}
            >
              <Database size={15} />
              <span>Load Offline Demo Catalog</span>
            </button>
          </div>
        </div>
      )}

      {status === 'succeeded' && filteredProducts.length === 0 && (
        <div className="state-box empty-box">
          <PackageX size={36} />
          <h3>No Products Match Your Filters</h3>
          <p>Try broadening your search query, rating threshold, or max price.</p>
          <button type="button" className="primary-btn" onClick={() => dispatch(resetFilters())}>
            Reset All Filters
          </button>
        </div>
      )}

      {status === 'succeeded' && filteredProducts.length > 0 && (
        <div className="product-grid">
          {filteredProducts.map((product) => (
            <article key={product.id} className="product-card">
              <div
                className="product-img-wrap"
                onClick={() => setSelectedProduct(product)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && setSelectedProduct(product)}
              >
                <img src={product.image} alt={product.title} loading="lazy" />
                <span className="quick-view-hint">
                  <Eye size={14} /> View Details
                </span>
              </div>

              <div className="product-body">
                <div className="product-meta">
                  <span className="product-cat-badge">{product.category}</span>
                  <span className="product-rating">
                    <Star size={13} fill="#f59e0b" color="#f59e0b" />
                    {product.rating?.rate ?? '4.0'} ({product.rating?.count ?? 0})
                  </span>
                </div>

                <h3
                  className="product-title"
                  onClick={() => setSelectedProduct(product)}
                  title={product.title}
                >
                  {product.title}
                </h3>

                <div className="product-footer">
                  <div className="product-price">{formatCurrency(product.price, currency)}</div>
                  <div className="product-btns">
                    <button
                      type="button"
                      className={`add-btn ${addedId === product.id ? 'added' : ''}`}
                      onClick={() => handleAdd(product)}
                    >
                      <ShoppingBag size={14} />
                      <span>{addedId === product.id ? 'Added!' : 'Add'}</span>
                    </button>
                    {addedId === product.id && (
                      <button type="button" className="view-cart-mini" onClick={onOpenCart}>
                        Cart
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAdd}
      />
    </div>
  );
}
