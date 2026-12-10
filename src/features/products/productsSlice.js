import { createSlice, createAsyncThunk, createEntityAdapter, createSelector } from '@reduxjs/toolkit';
import { FALLBACK_PRODUCTS } from './fallbackProducts';

export const productsAdapter = createEntityAdapter({
  selectId: (product) => product.id,
});

export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async (options = {}, { getState, rejectWithValue }) => {
    const state = getState();
    const shouldSimulateError = options.simulateError ?? state.preferences?.simulateError;

    if (shouldSimulateError) {
      await new Promise((resolve) => setTimeout(resolve, 450));
      return rejectWithValue('Simulated API failure: Unable to reach Fake Store API.');
    }

    try {
      const response = await fetch('https://fakestoreapi.com/products');
      if (!response.ok) {
        return rejectWithValue(`Fake Store API returned status ${response.status}`);
      }
      const data = await response.json();
      if (!Array.isArray(data)) {
        return rejectWithValue('Invalid product response format from API.');
      }
      return data;
    } catch (error) {
      return rejectWithValue(error?.message || 'Network error while fetching Fake Store API.');
    }
  }
);

const initialState = productsAdapter.getInitialState({
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
  source: null, // 'api' | 'fallback'
  lastFetchedAt: null,
  filters: {
    category: 'all',
    searchQuery: '',
    sortBy: 'featured', // 'featured' | 'price-asc' | 'price-desc' | 'rating-desc' | 'title-asc'
    minRating: 0,
    maxPrice: 1200,
  },
});

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setCategory(state, action) {
      state.filters.category = action.payload;
    },
    setSearchQuery(state, action) {
      state.filters.searchQuery = action.payload;
    },
    setSortBy(state, action) {
      state.filters.sortBy = action.payload;
    },
    setMinRating(state, action) {
      state.filters.minRating = Number(action.payload) || 0;
    },
    setMaxPrice(state, action) {
      state.filters.maxPrice = Number(action.payload) || 1200;
    },
    resetFilters(state) {
      state.filters = {
        category: 'all',
        searchQuery: '',
        sortBy: 'featured',
        minRating: 0,
        maxPrice: 1200,
      };
    },
    loadFallbackCatalog(state) {
      productsAdapter.setAll(state, FALLBACK_PRODUCTS);
      state.status = 'succeeded';
      state.error = null;
      state.source = 'fallback';
      state.lastFetchedAt = new Date().toISOString();
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.error = null;
        state.source = 'api';
        state.lastFetchedAt = new Date().toISOString();
        productsAdapter.setAll(state, action.payload);
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || action.error?.message || 'Failed to load products.';
      });
  },
});

export const {
  setCategory,
  setSearchQuery,
  setSortBy,
  setMinRating,
  setMaxPrice,
  resetFilters,
  loadFallbackCatalog,
} = productsSlice.actions;

export const {
  selectAll: selectAllProducts,
  selectById: selectProductById,
  selectIds: selectProductIds,
  selectTotal: selectTotalProducts,
} = productsAdapter.getSelectors((state) => state.products);

export const selectProductsStatus = (state) => state.products.status;
export const selectProductsError = (state) => state.products.error;
export const selectProductsFilters = (state) => state.products.filters;
export const selectProductsSource = (state) => state.products.source;

export const selectCategories = createSelector([selectAllProducts], (products) => {
  const unique = new Set(products.map((p) => p.category));
  return ['all', ...Array.from(unique).sort()];
});

export const selectFilteredProducts = createSelector(
  [selectAllProducts, selectProductsFilters],
  (products, filters) => {
    const query = filters.searchQuery.trim().toLowerCase();

    const filtered = products.filter((product) => {
      if (filters.category !== 'all' && product.category !== filters.category) return false;
      if (product.price > filters.maxPrice) return false;
      if ((product.rating?.rate ?? 0) < filters.minRating) return false;
      if (query) {
        const matchTitle = product.title.toLowerCase().includes(query);
        const matchDesc = product.description.toLowerCase().includes(query);
        const matchCat = product.category.toLowerCase().includes(query);
        if (!matchTitle && !matchDesc && !matchCat) return false;
      }
      return true;
    });

    const sorted = [...filtered];
    switch (filters.sortBy) {
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'rating-desc':
        sorted.sort((a, b) => (b.rating?.rate ?? 0) - (a.rating?.rate ?? 0));
        break;
      case 'title-asc':
        sorted.sort((a, b) => a.title.localeCompare(b.title));
        break;
      default:
        break;
    }
    return sorted;
  }
);

export default productsSlice.reducer;
