import { recordAction } from '../features/analytics/analyticsSlice';
import { saveToStorage, STORAGE_KEYS } from '../utils/storage';

/**
 * Custom middleware to inspect dispatched actions, measure reducer execution time,
 * log behavior, and capture analytics metrics in the Redux store.
 */
export const analyticsLoggerMiddleware = (store) => (next) => (action) => {
  if (action.type?.startsWith('analytics/')) {
    return next(action);
  }

  const start = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const result = next(action);
  const end = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const durationMs = Number((end - start).toFixed(2));

  let summary = '';
  if (action.type === 'cart/addToCart') summary = action.payload?.title?.slice(0, 32) || '';
  else if (action.type === 'products/setCategory') summary = `Category: ${action.payload}`;
  else if (action.type === 'products/setSearchQuery') summary = action.payload ? `"${action.payload}"` : '';
  else if (action.type === 'cart/applyPromoCode') summary = `Code: ${action.payload}`;
  else if (action.type?.endsWith('/rejected')) summary = String(action.payload || 'Error');

  if (typeof console !== 'undefined' && typeof process === 'undefined') {
    console.info(`[RTK Middleware] ${action.type} (${durationMs}ms)`, summary || '');
  }

  store.dispatch(
    recordAction({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      type: action.type,
      timestamp: new Date().toLocaleTimeString(),
      durationMs,
      summary,
    })
  );

  return result;
};

/**
 * Custom persistence middleware to sync cart, auth, orders, and preferences
 * to localStorage across browser refreshes.
 */
export const persistenceMiddleware = (store) => (next) => (action) => {
  const result = next(action);
  const state = store.getState();

  if (action.type?.startsWith('cart/') || action.type === 'orders/placeOrder/fulfilled') {
    saveToStorage(STORAGE_KEYS.CART, {
      items: state.cart.items,
      promoCode: state.cart.promoCode,
    });
  }

  if (action.type?.startsWith('auth/')) {
    saveToStorage(STORAGE_KEYS.AUTH, {
      user: state.auth.user,
      isAuthenticated: state.auth.isAuthenticated,
    });
  }

  if (action.type?.startsWith('orders/')) {
    saveToStorage(STORAGE_KEYS.ORDERS, {
      history: state.orders.history,
      lastOrder: state.orders.lastOrder,
    });
  }

  if (action.type?.startsWith('preferences/')) {
    saveToStorage(STORAGE_KEYS.PREFERENCES, {
      currency: state.preferences.currency,
      simulateError: state.preferences.simulateError,
      showInspector: state.preferences.showInspector,
    });
  }

  return result;
};
