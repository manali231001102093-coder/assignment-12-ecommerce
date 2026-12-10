import { describe, it, expect } from 'vitest';
import { createAppStore } from '../app/store';
import {
  fetchProducts,
  loadFallbackCatalog,
  selectAllProducts,
  selectFilteredProducts,
  setCategory,
  setSearchQuery,
  setSortBy,
} from '../features/products/productsSlice';
import {
  addToCart,
  applyPromoCode,
  clearCart,
  selectCartCount,
  selectCartTotals,
  updateQuantity,
} from '../features/cart/cartSlice';
import { loginUser, logout, selectIsAuthenticated } from '../features/auth/authSlice';
import { placeOrder, selectOrderHistory } from '../features/orders/ordersSlice';

describe('Assignment 12 — Redux Toolkit E-Commerce Store', () => {
  it('normalizes products via createEntityAdapter and filters/sorts with memoized selectors', () => {
    const store = createAppStore();
    store.dispatch(loadFallbackCatalog());

    const all = selectAllProducts(store.getState());
    expect(all.length).toBeGreaterThan(0);

    store.dispatch(setCategory('electronics'));
    store.dispatch(setSortBy('price-asc'));
    const electronics = selectFilteredProducts(store.getState());
    expect(electronics.every((p) => p.category === 'electronics')).toBe(true);
    expect(electronics[0].price).toBeLessThanOrEqual(electronics[electronics.length - 1].price);

    store.dispatch(setSearchQuery('SSD'));
    const searched = selectFilteredProducts(store.getState());
    expect(searched.length).toBe(1);
    expect(searched[0].title).toContain('SSD');
  });

  it('handles async fetchProducts pending, rejected, and fulfilled states', async () => {
    const store = createAppStore();

    // Simulated API error path
    await store.dispatch(fetchProducts({ simulateError: true }));
    expect(store.getState().products.status).toBe('failed');
    expect(store.getState().products.error).toContain('Simulated API failure');

    // Mocked fetch fulfillment path
    const originalFetch = globalThis.fetch;
    globalThis.fetch = async () => ({
      ok: true,
      json: async () => [
        {
          id: 99,
          title: 'Mocked Redux Product',
          price: 50,
          description: 'Test product',
          category: 'electronics',
          image: 'https://example.com/p.png',
          rating: { rate: 4.5, count: 10 },
        },
      ],
    });

    await store.dispatch(fetchProducts({ simulateError: false }));
    expect(store.getState().products.status).toBe('succeeded');
    expect(selectAllProducts(store.getState())).toHaveLength(1);

    globalThis.fetch = originalFetch;
  });

  it('calculates subtotal, bulk/promo discounts, tax, shipping, and final price accurately', () => {
    const store = createAppStore();
    store.dispatch(addToCart({ id: 1, title: 'Laptop Bag', price: 100, image: '', category: 'bags' }));
    store.dispatch(addToCart({ id: 1, title: 'Laptop Bag', price: 100, image: '', category: 'bags' }));
    expect(selectCartCount(store.getState())).toBe(2);

    store.dispatch(applyPromoCode('SAVE10'));
    const totals = selectCartTotals(store.getState());
    expect(totals.subtotal).toBe(200);
    expect(totals.bulkDiscount).toBe(10); // 5% on >= 200
    expect(totals.promoDiscount).toBe(19); // 10% on 190
    expect(totals.taxableAmount).toBe(171);
    expect(totals.tax).toBe(30.78); // 18% of 171
    expect(totals.shipping).toBe(0); // >= 100 free shipping
    expect(totals.finalPrice).toBe(201.78);

    store.dispatch(updateQuantity({ id: 1, quantity: 0 }));
    expect(selectCartCount(store.getState())).toBe(0);
    store.dispatch(clearCart());
  });

  it('manages authentication and asynchronous checkout order placement', async () => {
    const store = createAppStore();
    expect(selectIsAuthenticated(store.getState())).toBe(false);

    await store.dispatch(
      loginUser({ name: 'Manali Ghosh', email: 'manali@tiu.edu.in', password: 'secret' })
    );
    expect(selectIsAuthenticated(store.getState())).toBe(true);

    store.dispatch(addToCart({ id: 2, title: 'Mechanical Keyboard', price: 120, image: '', category: 'electronics' }));
    await store.dispatch(
      placeOrder({
        shippingDetails: {
          fullName: 'Manali Ghosh',
          address: 'Salt Lake',
          city: 'Kolkata',
          postalCode: '700091',
          phone: '9875323579',
        },
        paymentMethod: 'UPI',
      })
    );

    expect(selectCartCount(store.getState())).toBe(0);
    const history = selectOrderHistory(store.getState());
    expect(history).toHaveLength(1);
    expect(history[0].status).toBe('Confirmed');

    store.dispatch(logout());
    expect(selectIsAuthenticated(store.getState())).toBe(false);
  });
});
