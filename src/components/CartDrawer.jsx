import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { X, Plus, Minus, Trash2, Tag, ArrowRight, ShoppingBag } from 'lucide-react';
import {
  selectCartItems,
  selectCartTotals,
  selectPromoCode,
  selectPromoError,
  updateQuantity,
  removeFromCart,
  clearCart,
  applyPromoCode,
  removePromoCode,
} from '../features/cart/cartSlice';
import { selectCurrency } from '../features/preferences/preferencesSlice';
import { formatCurrency } from '../utils/formatPrice';

export default function CartDrawer({ isOpen, onClose }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const items = useSelector(selectCartItems);
  const totals = useSelector(selectCartTotals);
  const promoCode = useSelector(selectPromoCode);
  const promoError = useSelector(selectPromoError);
  const currency = useSelector(selectCurrency);
  const [promoInput, setPromoInput] = useState('');

  if (!isOpen) return null;

  const handleApplyPromo = (e) => {
    e.preventDefault();
    dispatch(applyPromoCode(promoInput));
  };

  const handleCheckout = () => {
    onClose();
    navigate('/checkout');
  };

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside className="cart-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div className="drawer-title">
            <ShoppingBag size={20} />
            <h3>Your Cart ({items.reduce((s, i) => s + i.quantity, 0)})</h3>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close cart">
            <X size={20} />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="drawer-empty">
            <ShoppingBag size={44} strokeWidth={1.3} />
            <p>Your cart is empty.</p>
            <span>Add products from the catalog to calculate discounts, tax, and totals.</span>
          </div>
        ) : (
          <>
            <div className="drawer-items">
              {items.map((item) => (
                <div key={item.id} className="cart-item">
                  <img src={item.image} alt={item.title} />
                  <div className="cart-item-info">
                    <div className="cart-item-title">{item.title}</div>
                    <div className="cart-item-price">{formatCurrency(item.price, currency)}</div>
                    <div className="qty-row">
                      <button
                        type="button"
                        className="qty-btn"
                        onClick={() =>
                          dispatch(updateQuantity({ id: item.id, quantity: item.quantity - 1 }))
                        }
                      >
                        <Minus size={13} />
                      </button>
                      <span className="qty-val">{item.quantity}</span>
                      <button
                        type="button"
                        className="qty-btn"
                        onClick={() =>
                          dispatch(updateQuantity({ id: item.id, quantity: item.quantity + 1 }))
                        }
                      >
                        <Plus size={13} />
                      </button>
                      <button
                        type="button"
                        className="remove-item-btn"
                        onClick={() => dispatch(removeFromCart(item.id))}
                        title="Remove item"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="drawer-footer">
              <form className="promo-form" onSubmit={handleApplyPromo}>
                <div className="promo-input-wrap">
                  <Tag size={14} />
                  <input
                    type="text"
                    placeholder="Promo code (SAVE10, TIU15, REDUX20)"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                  />
                </div>
                <button type="submit" className="secondary-btn">
                  Apply
                </button>
              </form>
              {promoError && <div className="promo-error">{promoError}</div>}
              {promoCode && (
                <div className="promo-applied">
                  <span>
                    Code <strong>{promoCode}</strong> active
                  </span>
                  <button type="button" onClick={() => dispatch(removePromoCode())}>
                    Remove
                  </button>
                </div>
              )}

              <div className="totals-box">
                <div className="total-row">
                  <span>Subtotal</span>
                  <span>{formatCurrency(totals.subtotal, currency)}</span>
                </div>
                {totals.bulkDiscount > 0 && (
                  <div className="total-row discount">
                    <span>5% Bulk Discount (&ge; $200)</span>
                    <span>-{formatCurrency(totals.bulkDiscount, currency)}</span>
                  </div>
                )}
                {totals.promoDiscount > 0 && (
                  <div className="total-row discount">
                    <span>Promo ({promoCode})</span>
                    <span>-{formatCurrency(totals.promoDiscount, currency)}</span>
                  </div>
                )}
                <div className="total-row">
                  <span>Estimated Tax (18% GST)</span>
                  <span>{formatCurrency(totals.tax, currency)}</span>
                </div>
                <div className="total-row">
                  <span>Shipping</span>
                  <span>{totals.shipping === 0 ? 'FREE' : formatCurrency(totals.shipping, currency)}</span>
                </div>
                <div className="total-row grand">
                  <span>Final Total</span>
                  <span>{formatCurrency(totals.finalPrice, currency)}</span>
                </div>
              </div>

              <div className="drawer-actions">
                <button type="button" className="ghost-btn" onClick={() => dispatch(clearCart())}>
                  Clear Cart
                </button>
                <button type="button" className="primary-btn" onClick={handleCheckout}>
                  <span>Checkout</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
