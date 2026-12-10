import { configureStore } from '@reduxjs/toolkit';
import productsReducer from '../features/products/productsSlice';
import cartReducer from '../features/cart/cartSlice';
import authReducer from '../features/auth/authSlice';
import ordersReducer from '../features/orders/ordersSlice';
import preferencesReducer from '../features/preferences/preferencesSlice';
import analyticsReducer from '../features/analytics/analyticsSlice';
import { analyticsLoggerMiddleware, persistenceMiddleware } from './middleware';

export function createAppStore(preloadedState) {
  return configureStore({
    reducer: {
      products: productsReducer,
      cart: cartReducer,
      auth: authReducer,
      orders: ordersReducer,
      preferences: preferencesReducer,
      analytics: analyticsReducer,
    },
    preloadedState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(analyticsLoggerMiddleware, persistenceMiddleware),
  });
}

export const store = createAppStore();
