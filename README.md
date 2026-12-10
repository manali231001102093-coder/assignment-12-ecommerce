# Assignment 12 — Redux Toolkit E-Commerce Application

**Student:** Manali Ghosh | **ID:** 231001102093 | **Program:** BCA(H)  
**University:** Techno India University, West Bengal

## Features & Redux Toolkit Concepts
- `configureStore()` with combined feature slices and custom middleware
- `createEntityAdapter()` for normalized product catalog management
- `createAsyncThunk()` & `extraReducers` for Fake Store API fetching, simulated login, and async checkout (`loading` / `succeeded` / `failed` states + simulated error mode)
- Memoized `createSelector` selectors for filtered/sorted products and cart pricing (subtotal, 5% bulk discount, promo codes `SAVE10`/`TIU15`/`REDUX20`, 18% tax, shipping, final price)
- Custom middleware for action logging, live Redux analytics inspector, and `localStorage` state persistence
- Protected routes (`/checkout` and `/orders`) using React Router + Redux auth state
- Unit tests via Vitest covering reducers, selectors, and async thunks

## Scripts
```bash
npm install
npm run dev
npm test
npm run build
```
