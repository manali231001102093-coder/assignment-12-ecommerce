export const STORAGE_KEYS = {
  CART: 'rtk_a12_cart',
  AUTH: 'rtk_a12_auth',
  ORDERS: 'rtk_a12_orders',
  PREFERENCES: 'rtk_a12_preferences',
};

export function loadFromStorage(key, fallback) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return fallback;
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function saveToStorage(key, value) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}
