import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { loadFromStorage, STORAGE_KEYS } from '../../utils/storage';
import { clearCart, selectCartItems, selectCartTotals, selectPromoCode } from '../cart/cartSlice';

export const placeOrder = createAsyncThunk(
  'orders/placeOrder',
  async ({ shippingDetails, paymentMethod }, { getState, dispatch, rejectWithValue }) => {
    const state = getState();
    const items = selectCartItems(state);
    if (!items.length) {
      return rejectWithValue('Cannot place an order with an empty cart.');
    }

    await new Promise((resolve) => setTimeout(resolve, 650));

    if (state.preferences?.simulateError) {
      return rejectWithValue('Simulated payment gateway timeout. Please retry.');
    }

    const totals = selectCartTotals(state);
    const promoCode = selectPromoCode(state);
    const order = {
      orderId: `ORD-${Date.now().toString(36).toUpperCase()}`,
      createdAt: new Date().toISOString(),
      status: 'Confirmed',
      customer: state.auth.user,
      shippingDetails,
      paymentMethod,
      promoCode,
      items: items.map((item) => ({ ...item })),
      totals,
    };

    dispatch(clearCart());
    return order;
  }
);

const persisted = loadFromStorage(STORAGE_KEYS.ORDERS, null);

const initialState = persisted
  ? { ...persisted, status: 'idle', error: null }
  : {
      history: [],
      lastOrder: null,
      status: 'idle',
      error: null,
    };

const ordersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    clearLastOrder(state) {
      state.lastOrder = null;
    },
    resetOrderError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(placeOrder.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(placeOrder.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.lastOrder = action.payload;
        state.history.unshift(action.payload);
        state.error = null;
      })
      .addCase(placeOrder.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Checkout failed.';
      });
  },
});

export const { clearLastOrder, resetOrderError } = ordersSlice.actions;

export const selectOrderHistory = (state) => state.orders.history;
export const selectLastOrder = (state) => state.orders.lastOrder;
export const selectOrderStatus = (state) => state.orders.status;
export const selectOrderError = (state) => state.orders.error;

export default ordersSlice.reducer;
