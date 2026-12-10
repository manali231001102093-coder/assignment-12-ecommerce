import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  logs: [], // [{ id, type, timestamp, durationMs, summary }]
  metrics: {
    totalActions: 0,
    cartAdds: 0,
    searches: 0,
    checkouts: 0,
    apiErrors: 0,
  },
};

const analyticsSlice = createSlice({
  name: 'analytics',
  initialState,
  reducers: {
    recordAction(state, action) {
      const entry = action.payload;
      state.metrics.totalActions += 1;
      if (entry.type === 'cart/addToCart') state.metrics.cartAdds += 1;
      if (entry.type === 'products/setSearchQuery' && entry.summary) state.metrics.searches += 1;
      if (entry.type === 'orders/placeOrder/fulfilled') state.metrics.checkouts += 1;
      if (entry.type.endsWith('/rejected')) state.metrics.apiErrors += 1;

      state.logs.unshift(entry);
      if (state.logs.length > 30) {
        state.logs.pop();
      }
    },
    clearLogs(state) {
      state.logs = [];
    },
  },
});

export const { recordAction, clearLogs } = analyticsSlice.actions;
export const selectAnalyticsLogs = (state) => state.analytics.logs;
export const selectAnalyticsMetrics = (state) => state.analytics.metrics;

export default analyticsSlice.reducer;
