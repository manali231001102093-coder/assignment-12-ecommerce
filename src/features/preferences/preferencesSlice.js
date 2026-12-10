import { createSlice } from '@reduxjs/toolkit';
import { loadFromStorage, STORAGE_KEYS } from '../../utils/storage';

const defaultPrefs = {
  currency: 'USD', // 'USD' | 'INR'
  simulateError: false,
  showInspector: false,
};

const persisted = loadFromStorage(STORAGE_KEYS.PREFERENCES, null);

const preferencesSlice = createSlice({
  name: 'preferences',
  initialState: persisted ? { ...defaultPrefs, ...persisted } : defaultPrefs,
  reducers: {
    setCurrency(state, action) {
      state.currency = action.payload;
    },
    toggleSimulateError(state) {
      state.simulateError = !state.simulateError;
    },
    toggleInspector(state) {
      state.showInspector = !state.showInspector;
    },
  },
});

export const { setCurrency, toggleSimulateError, toggleInspector } = preferencesSlice.actions;

export const selectCurrency = (state) => state.preferences.currency;
export const selectSimulateError = (state) => state.preferences.simulateError;
export const selectShowInspector = (state) => state.preferences.showInspector;

export default preferencesSlice.reducer;
