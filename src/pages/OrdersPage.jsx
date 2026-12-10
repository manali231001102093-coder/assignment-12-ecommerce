import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { PackageCheck, Calendar, MapPin, ShoppingBag } from 'lucide-react';
import { selectOrderHistory } from '../features/orders/ordersSlice';
import { selectCurrency } from '../features/preferences/preferencesSlice';
import { formatCurrency } from '../utils/formatPrice';

export default function OrdersPage() {
  const orders = useSelector(selectOrderHistory);
  const currency = useSelector(selectCurrency);

  return (
    <div className="page-container">
      <div className="section-head">
        <div>
          <h2>Order History</h2>
          <p>Protected view showing completed orders persisted in Redux & localStorage.</p>
        </div>
        <Link to="/" className="secondary-btn">
          Browse Catalog
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="state-box empty-box">
          <ShoppingBag size={36} />
          <h3>No Orders Placed Yet</h3>
          <p>Add products to your cart and complete the checkout workflow to see orders here.</p>
          <Link to="/" className="primary-btn">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <article key={order.orderId} className="order-card">
              <div className="order-top">
                <div className="order-id">
                  <PackageCheck size={18} />
                  <strong>{order.orderId}</strong>
                  <span className="status-pill">{order.status}</span>
                </div>
                <div className="order-date">
                  <Calendar size={14} />
                  <span>{new Date(order.createdAt).toLocaleString()}</span>
                </div>
              </div>

              <div className="order-items-grid">
                {order.items.map((item) => (
                  <div key={item.id} className="order-item-chip">
                    <img src={item.image} alt={item.title} />
                    <div>
                      <div className="order-item-name">{item.title}</div>
                      <div className="order-item-qty">
                        Qty: {item.quantity} × {formatCurrency(item.price, currency)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="order-bottom">
                <div className="order-ship">
                  <MapPin size={14} />
                  <span>
                    {order.shippingDetails.fullName}, {order.shippingDetails.address},{' '}
                    {order.shippingDetails.city} - {order.shippingDetails.postalCode}
                  </span>
                </div>
                <div className="order-total">
                  Total: <strong>{formatCurrency(order.totals.finalPrice, currency)}</strong>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
