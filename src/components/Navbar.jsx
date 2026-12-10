import { Link, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  ShoppingCart,
  Package,
  Store,
  LogIn,
  LogOut,
  Activity,
  AlertTriangle,
  UserCheck,
} from 'lucide-react';
import { selectCartCount } from '../features/cart/cartSlice';
import { selectCurrentUser, selectIsAuthenticated, logout } from '../features/auth/authSlice';
import {
  selectCurrency,
  selectShowInspector,
  selectSimulateError,
  setCurrency,
  toggleInspector,
  toggleSimulateError,
} from '../features/preferences/preferencesSlice';
import { fetchProducts } from '../features/products/productsSlice';

export default function Navbar({ onOpenCart }) {
  const dispatch = useDispatch();
  const location = useLocation();
  const cartCount = useSelector(selectCartCount);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const user = useSelector(selectCurrentUser);
  const currency = useSelector(selectCurrency);
  const simulateError = useSelector(selectSimulateError);
  const showInspector = useSelector(selectShowInspector);

  const handleToggleError = () => {
    dispatch(toggleSimulateError());
    dispatch(fetchProducts({ simulateError: !simulateError }));
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          <div className="brand-badge">RTK</div>
          <div>
            <div className="brand-name">ShopToolkit</div>
            <div className="brand-sub">Assignment 12 • Fake Store</div>
          </div>
        </Link>

        <nav className="nav-links">
          <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>
            <Store size={16} />
            <span>Catalog</span>
          </Link>
          <Link to="/orders" className={`nav-link ${location.pathname === '/orders' ? 'active' : ''}`}>
            <Package size={16} />
            <span>Orders</span>
          </Link>
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className={`pill-btn ${simulateError ? 'danger-active' : ''}`}
            onClick={handleToggleError}
            title="Toggle simulated API failure to test rejected states and retry"
          >
            <AlertTriangle size={14} />
            <span>{simulateError ? 'Error Mode: ON' : 'Simulate Error'}</span>
          </button>

          <button
            type="button"
            className={`pill-btn ${showInspector ? 'primary-active' : ''}`}
            onClick={() => dispatch(toggleInspector())}
            title="Toggle Redux Middleware & Analytics Inspector"
          >
            <Activity size={14} />
            <span>Inspector</span>
          </button>

          <select
            aria-label="Select currency"
            className="currency-select"
            value={currency}
            onChange={(e) => dispatch(setCurrency(e.target.value))}
          >
            <option value="USD">USD ($)</option>
            <option value="INR">INR (₹)</option>
          </select>

          <button type="button" className="cart-btn" onClick={onOpenCart}>
            <ShoppingCart size={18} />
            <span>Cart</span>
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </button>

          {isAuthenticated ? (
            <div className="auth-chip">
              <UserCheck size={15} />
              <span className="auth-name">{user?.name?.split(' ')[0]}</span>
              <button
                type="button"
                className="icon-btn"
                onClick={() => dispatch(logout())}
                title="Logout"
              >
                <LogOut size={15} />
              </button>
            </div>
          ) : (
            <Link to="/login" className="login-link">
              <LogIn size={16} />
              <span>Login</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
