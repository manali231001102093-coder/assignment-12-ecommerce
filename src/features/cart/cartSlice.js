import { createSlice, createSelector } from '@reduxjs/toolkit';
import { loadFromStorage, STORAGE_KEYS } from '../../utils/storage';

const PROMO_CODES = {
  SAVE10: 0.1,
  REDUX20: 0.2,
  TIU15: 0.15,
};

const defaultCartState = {
  items: [], // [{ id, title, price, image, category, quantity }]
  promoCode: null,
  promoError: null,
};

const persisted = loadFromStorage(STORAGE_KEYS.CART, null);

const initialState = persisted
  ? { ...defaultCartState, ...persisted, promoError: null }
  : defaultCartState;

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart(state, action) {
      const product = action.payload;
      const existing = state.items.find((item) => item.id === product.id);
      if (existing) {
        existing.quantity += 1;
      } else {
        state.items.push({
          id: product.id,
          title: product.title,
          price: product.price,
          image: product.image,
          category: product.category,
          quantity: 1,
        });
      }
    },
    updateQuantity(state, action) {
      const { id, quantity } = action.payload;
      if (quantity <= 0) {
        state.items = state.items.filter((item) => item.id !== id);
        return;
      }
      const existing = state.items.find((item) => item.id === id);
      if (existing) {
        existing.quantity = quantity;
      }
    },
    removeFromCart(state, action) {
      state.items = state.items.filter((item) => item.id !== action.payload);
    },
    clearCart(state) {
      state.items = [];
      state.promoCode = null;
      state.promoError = null;
    },
    applyPromoCode(state, action) {
      const code = String(action.payload || '').trim().toUpperCase();
      if (!code) {
        state.promoError = 'Please enter a promo code.';
        return;
      }
      if (!PROMO_CODES[code]) {
        state.promoError = `Invalid code "${code}". Try SAVE10, TIU15, or REDUX20.`;
        return;
      }
      state.promoCode = code;
      state.promoError = null;
    },
    removePromoCode(state) {
      state.promoCode = null;
      state.promoError = null;
    },
  },
});

export const {
  addToCart,
  updateQuantity,
  removeFromCart,
  clearCart,
  applyPromoCode,
  removePromoCode,
} = cartSlice.actions;

export const selectCartItems = (state) => state.cart.items;
export const selectPromoCode = (state) => state.cart.promoCode;
export const selectPromoError = (state) => state.cart.promoError;

export const selectCartCount = createSelector([selectCartItems], (items) =>
  items.reduce((sum, item) => sum + item.quantity, 0)
);

export const selectCartTotals = createSelector(
  [selectCartItems, selectPromoCode],
  (items, promoCode) => {
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    // Automatic 5% bulk discount for orders >= $200
    const bulkDiscount = subtotal >= 200 ? subtotal * 0.05 : 0;
    const promoRate = promoCode && PROMO_CODES[promoCode] ? PROMO_CODES[promoCode] : 0;
    const promoDiscount = (subtotal - bulkDiscount) * promoRate;
    const totalDiscount = bulkDiscount + promoDiscount;
    const taxableAmount = Math.max(0, subtotal - totalDiscount);
    const tax = taxableAmount * 0.18; // 18% GST/VAT
    const shipping = subtotal === 0 || taxableAmount >= 100 ? 0 : 9.99;
    const finalPrice = taxableAmount + tax + shipping;

    return {
      subtotal: Number(subtotal.toFixed(2)),
      bulkDiscount: Number(bulkDiscount.toFixed(2)),
      promoDiscount: Number(promoDiscount.toFixed(2)),
      totalDiscount: Number(totalDiscount.toFixed(2)),
      taxableAmount: Number(taxableAmount.toFixed(2)),
      tax: Number(tax.toFixed(2)),
      shipping: Number(shipping.toFixed(2)),
      finalPrice: Number(finalPrice.toFixed(2)),
    };
  }
);

export default cartSlice.reducer;
