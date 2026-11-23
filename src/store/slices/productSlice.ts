import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export interface Product {
  _id: string;
  title: string;
  slug: string;
  authorOrBrand?: string;
  description: string;
  whyWeRecommend?: string;
  category: 'Books' | 'Gear' | 'Collectibles' | 'Documentaries' | 'Other';
  era: 'ww1' | 'ww2' | 'cold-war' | 'modern' | 'general';
  asin?: string;
  affiliateUrl: string;
  image: string;
  rating?: number;
  isFeatured?: boolean;
  isPublished?: boolean;
  clicks?: number;
  relatedBattleSlug?: string;
  relatedArticleSlug?: string;
  createdAt?: string;
}

interface ProductState {
  products: Product[];
  loading: boolean;
  submitting: boolean;
  error: string | null;
}

const initialState: ProductState = {
  products: [],
  loading: false,
  submitting: false,
  error: null,
};

export const fetchProducts = createAsyncThunk(
  'products/fetchAll',
  async (
    params: { category?: string; era?: string; search?: string; all?: boolean } = {},
    { rejectWithValue }
  ) => {
    try {
      const query = new URLSearchParams();
      if (params.category && params.category !== 'all') query.append('category', params.category);
      if (params.era && params.era !== 'all') query.append('era', params.era);
      if (params.search) query.append('search', params.search);
      if (params.all) query.append('all', 'true');

      const res = await axios.get(`${API_URL}/products?${query.toString()}`);
      return res.data.products || [];
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch products');
    }
  }
);

export const createProduct = createAsyncThunk(
  'products/create',
  async (payload: Partial<Product>, { rejectWithValue }) => {
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      const res = await axios.post(`${API_URL}/products`, payload, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      return res.data.product;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Failed to create product');
    }
  }
);

export const updateProduct = createAsyncThunk(
  'products/update',
  async ({ id, data }: { id: string; data: Partial<Product> }, { rejectWithValue }) => {
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      const res = await axios.put(`${API_URL}/products/${id}`, data, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      return res.data.product;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Failed to update product');
    }
  }
);

export const deleteProduct = createAsyncThunk(
  'products/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      await axios.delete(`${API_URL}/products/${id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      return id;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Failed to delete product');
    }
  }
);

export const trackProductClick = createAsyncThunk('products/trackClick', async (id: string) => {
  try {
    await axios.post(`${API_URL}/products/${id}/click`);
  } catch {
    // Silent fail so outbound navigation is never blocked
  }
});

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.products = action.payload;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(createProduct.pending, (state) => {
        state.submitting = true;
      })
      .addCase(createProduct.fulfilled, (state, action) => {
        state.submitting = false;
        state.products.unshift(action.payload);
      })
      .addCase(createProduct.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload as string;
      })
      .addCase(updateProduct.fulfilled, (state, action) => {
        const idx = state.products.findIndex((p) => p._id === action.payload._id);
        if (idx !== -1) state.products[idx] = action.payload;
      })
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.products = state.products.filter((p) => p._id !== action.payload);
      });
  },
});

export default productSlice.reducer;