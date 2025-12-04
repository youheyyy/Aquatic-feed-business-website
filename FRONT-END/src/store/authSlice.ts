// src/store/authSlice.ts
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import authApi from '../api/authApi';
import { AuthState, LoginRequest, RegisterRequest, User } from '../types/auth';

// Auto-load from localStorage to persist login sessions
const initialState: AuthState = {
  user: JSON.parse(localStorage.getItem('user') || 'null'),
  accessToken: localStorage.getItem('accessToken'),
  refreshToken: localStorage.getItem('refreshToken'),
  isAuthenticated: !!localStorage.getItem('accessToken'),
  loading: false,
  error: null
};

export const login = createAsyncThunk(
  'auth/login',
  async (credentials: LoginRequest, { rejectWithValue }) => {
    try {
      const response = await authApi.login(credentials);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Đăng nhập thất bại');
    }
  }
);

export const register = createAsyncThunk(
  'auth/register',
  async (userData: RegisterRequest, { rejectWithValue }) => {
    try {
      const response = await authApi.register(userData);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Đăng ký thất bại');
    }
  }
);

export const getMe = createAsyncThunk(
  'auth/getMe',
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { auth: AuthState };
      const accessToken = state.auth.accessToken;
      if (!accessToken) throw new Error('No access token');

      const response = await authApi.getMe(accessToken);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Lấy thông tin thất bại');
    }
  }
);

export const logout = createAsyncThunk(
  'auth/logout',
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { auth: AuthState };
      const accessToken = state.auth.accessToken;
      if (accessToken) {
        await authApi.logout(accessToken);
      }
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Đăng xuất thất bại');
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setCredentials: (state, action: PayloadAction<{ user: User; accessToken: string; refreshToken: string }>) => {
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;
      state.isAuthenticated = true;

      localStorage.setItem('user', JSON.stringify(action.payload.user));
      localStorage.setItem('accessToken', action.payload.accessToken);
      localStorage.setItem('refreshToken', action.payload.refreshToken);
    },
    updateUserAvata: (state, action: PayloadAction<string>) => {
      if (state.user) {
        state.user.avata = action.payload;
        localStorage.setItem('user', JSON.stringify(state.user));
      }
    }
  },
  extraReducers: (builder) => {
    builder
      // Login
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.accessToken = action.payload.accessToken;
        state.refreshToken = action.payload.refreshToken;
        state.isAuthenticated = true;

        console.log('🔍 Login response:', action.payload);
        console.log('🔍 Customer data:', (action.payload as any).customer);

        localStorage.setItem('user', JSON.stringify(action.payload.user));
        localStorage.setItem('accessToken', action.payload.accessToken);
        localStorage.setItem('refreshToken', action.payload.refreshToken);

        // Store customer data if present
        if ((action.payload as any).customer) {
          console.log('✅ Storing customer data:', (action.payload as any).customer);
          localStorage.setItem('customer', JSON.stringify((action.payload as any).customer));

          // Merge guest cart if exists - run asynchronously
          setTimeout(async () => {
            try {
              const guestCartStr = localStorage.getItem('guestCart');
              if (guestCartStr) {
                const guestCart = JSON.parse(guestCartStr);
                if (guestCart && guestCart.length > 0) {
                  console.log('🔄 Merging guest cart with user account...', guestCart);

                  // Import cartService dynamically
                  const { cartService } = await import('../api/cartService');

                  // Prepare items for merge
                  const items = guestCart.map((item: any) => ({
                    productid: item.productid,
                    quantity: item.quantity,
                    unitprice: item.price
                  }));

                  // Call merge API
                  await cartService.mergeGuestCart((action.payload as any).customer.customerId, items);

                  // Clear guest cart after successful merge
                  localStorage.removeItem('guestCart');
                  console.log('✅ Guest cart merged and cleared');

                  // Trigger event to refresh cart
                  window.dispatchEvent(new Event('cartMerged'));
                }
              }
            } catch (error) {
              console.error('❌ Error merging guest cart:', error);
            }
          }, 100);
        } else {
          console.warn('⚠️ No customer data in login response!');
        }
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Register
      .addCase(register.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.accessToken = action.payload.accessToken;
        state.refreshToken = action.payload.refreshToken;
        state.isAuthenticated = true;

        localStorage.setItem('user', JSON.stringify(action.payload.user));
        localStorage.setItem('accessToken', action.payload.accessToken);
        localStorage.setItem('refreshToken', action.payload.refreshToken);

        // Store customer data if present
        if ((action.payload as any).customer) {
          localStorage.setItem('customer', JSON.stringify((action.payload as any).customer));
        }
      })
      .addCase(register.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Get Me
      .addCase(getMe.fulfilled, (state, action) => {
        state.user = action.payload;
        localStorage.setItem('user', JSON.stringify(action.payload));
      })
      // Logout
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.accessToken = null;
        state.refreshToken = null;
        state.isAuthenticated = false;

        localStorage.removeItem('user');
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('customer');
        localStorage.removeItem('guestCart');
      });
  }
});

export const { clearError, setCredentials, updateUserAvata } = authSlice.actions;
export default authSlice.reducer;