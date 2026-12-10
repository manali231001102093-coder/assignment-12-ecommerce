import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { CheckCircle2, CreditCard, ShieldCheck, AlertCircle, ShoppingBag } from 'lucide-react';
import { selectCartItems, selectCartTotals, selectPromoCode } from '../features/cart/cartSlice';
import { selectCurrentUser } from '../features/auth/authSlice';
import {
  placeOrder,
  selectLastOrder,
  selectOrderError,
  selectOrderStatus,
  clearLastOrder,
} from '../features/orders/ordersSlice';
import { selectCurrency } from '../features/preferences/preferencesSlice';
import { formatCurrency } from '../utils/formatPrice';

export default function CheckoutPage() {
  const dispatch = useDispatch();
  const items = useSelector(selectCartItems);
  const totals = useSelector(selectCartTotals);
  const promoCode = useSelector(selectPromoCode);
  const user = useSelector(selectCurrentUser);
  const orderStatus = useSelector(selectOrderStatus);
  const orderError = useSelector(selectOrderError);
  const lastOrder = useSelector(selectLastOrder);
  const currency = useSelector(selectCurrency);

  const [shippingDetails, setShippingDetails] = useState({
    fullName: user?.name || 'Manali Ghosh',
    address: 'EM-4/1, Sector V, Salt Lake',
    city: 'Kolkata',
    postalCode: '700091',
    phone: '9875323579',
  });
  const [paymentMethod, setPaymentMethod] = useState('UPI / Campus Card');

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(placeOrder({ shippingDetails, paymentMethod }));
  };

  if (lastOrder && items.length === 0) {
    return (
      <div className="page-container">
        <div className="confirmation-card">
          <CheckCircle2 size={48} className="confirm-icon" />
          <h2>Order Confirmed!</h2>
          <p className="confirm-id">
            Order Reference: <strong>{lastOrder.orderId}</strong>
          </p>
          <p className="confirm-sub">
            Thank you, {lastOrder.shippingDetails.fullName}. Your order has been saved to Redux
            order history and persisted across refreshes.
          </p>

          <div className="confirm-summary">
            <div>
              <span>Items</span>
              <strong>{lastOrder.items.reduce((s, i) => s + i.quantity, 0)}</strong>
            </div>
            <div>
              <span>Payment</span>
              <strong>{lastOrder.paymentMethod}</strong>
            </div>
            <div>
              <span>Total Paid</span>
              <strong>{formatCurrency(lastOrder.totals.finalPrice, currency)}</strong>
            </div>
          </div>

          <div className="state-actions">
            <Link
              to="/orders"
              className="primary-btn"
              onClick={() => dispatch(clearLastOrder())}
            >
              View Order History
            </Link>
            <Link to="/" className="secondary-btn" onClick={() => dispatch(clearLastOrder())}>
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="page-container">
        <div className="state-box empty-box">
          <ShoppingBag size={36} />
          <h3>Your Cart is Empty</h3>
          <p>Add items from the catalog before proceeding to checkout.</p>
          <Link to="/" className="primary-btn">
            Back to Catalog
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="checkout-layout">
        <form className="checkout-form-card" onSubmit={handleSubmit}>
          <div className="card-heading">
            <ShieldCheck size={20} />
            <h2>Protected Checkout Workflow</h2>
          </div>

          {orderError && (
            <div className="form-error">
              <AlertCircle size={16} />
              <span>{orderError}</span>
            </div>
          )}

          <div className="form-grid">
            <div className="field full">
              <label htmlFor="fullName">Recipient Name</label>
              <input
                id="fullName"
                value={shippingDetails.fullName}
                onChange={(e) =>
                  setShippingDetails({ ...shippingDetails, fullName: e.target.value })
                }
                required
              />
            </div>

            <div className="field full">
              <label htmlFor="address">Shipping Address</label>
              <input
                id="address"
                value={shippingDetails.address}
                onChange={(e) =>
                  setShippingDetails({ ...shippingDetails, address: e.target.value })
                }
                required
              />
            </div>

            <div className="field">
              <label htmlFor="city">City</label>
              <input
                id="city"
                value={shippingDetails.city}
                onChange={(e) => setShippingDetails({ ...shippingDetails, city: e.target.value })}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="postalCode">Postal Code</label>
              <input
                id="postalCode"
                value={shippingDetails.postalCode}
                onChange={(e) =>
                  setShippingDetails({ ...shippingDetails, postalCode: e.target.value })
                }
                required
              />
            </div>

            <div className="field">
              <label htmlFor="phone">Contact Phone</label>
              <input
                id="phone"
                value={shippingDetails.phone}
                onChange={(e) => setShippingDetails({ ...shippingDetails, phone: e.target.value })}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="paymentMethod">Payment Method</label>
              <select
                id="paymentMethod"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                <option value="UPI / Campus Card">UPI / Campus Card</option>
                <option value="Debit / Credit Card">Debit / Credit Card</option>
                <option value="Cash on Delivery">Cash on Delivery</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="primary-btn full"
            disabled={orderStatus === 'loading'}
          >
            <CreditCard size={17} />
            <span>
              {orderStatus === 'loading'
                ? 'Processing Order...'
                : `Confirm & Pay ${formatCurrency(totals.finalPrice, currency)}`}
            </span>
          </button>
        </form>

        <aside className="checkout-summary-card">
          <h3>Order Summary</h3>
          <div className="summary-items">
            {items.map((item) => (
              <div key={item.id} className="summary-item">
                <span>
                  {item.title.slice(0, 32)}... × {item.quantity}
                </span>
                <strong>{formatCurrency(item.price * item.quantity, currency)}</strong>
              </div>
            ))}
          </div>

          <div className="totals-box">
            <div className="total-row">
              <span>Subtotal</span>
              <span>{formatCurrency(totals.subtotal, currency)}</span>
            </div>
            {totals.totalDiscount > 0 && (
              <div className="total-row discount">
                <span>Discounts {promoCode ? `(${promoCode})` : ''}</span>
                <span>-{formatCurrency(totals.totalDiscount, currency)}</span>
              </div>
            )}
            <div className="total-row">
              <span>Tax (18% GST)</span>
              <span>{formatCurrency(totals.tax, currency)}</span>
            </div>
            <div className="total-row">
              <span>Shipping</span>
              <span>{totals.shipping === 0 ? 'FREE' : formatCurrency(totals.shipping, currency)}</span>
            </div>
            <div className="total-row grand">
              <span>Total</span>
              <span>{formatCurrency(totals.finalPrice, currency)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
