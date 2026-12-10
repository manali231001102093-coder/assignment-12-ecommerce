import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { loadFromStorage, STORAGE_KEYS } from '../../utils/storage';

export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async ({ email, password, name }, { rejectWithValue }) => {
    await new Promise((resolve) => setTimeout(resolve, 450));
    if (!email || !email.includes('@')) {
      return rejectWithValue('Please enter a valid email address.');
    }
    if (!password || password.length < 4) {
      return rejectWithValue('Password must be at least 4 characters.');
    }
    return {
      id: 'stu-231001102093',
      name: name?.trim() || 'Manali Ghosh',
      email: email.trim(),
      role: 'Student Customer',
      loggedInAt: new Date().toISOString(),
    };
  }
);

const persisted = loadFromStorage(STORAGE_KEYS.AUTH, null);

const initialState = persisted
  ? { ...persisted, status: 'idle', error: null }
  : {
      user: null,
      isAuthenticated: false,
      status: 'idle',
      error: null,
    };

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      state.user = null;
      state.isAuthenticated = false;
      state.status = 'idle';
      state.error = null;
    },
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.isAuthenticated = true;
        state.user = action.payload;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Login failed.';
      });
  },
});

export const { logout, clearAuthError } = authSlice.actions;

export const selectAuth = (state) => state.auth;
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated;
export const selectCurrentUser = (state) => state.auth.user;

export default authSlice.reducer;
