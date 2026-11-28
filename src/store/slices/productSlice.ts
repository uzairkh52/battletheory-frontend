import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import API from '@/lib/api';

export interface ProductCategory {
  _id: string;
  name: string;
  slug?: string;
}

export interface Product {
  _id: string;
  title: string;
  slug: string;
  authorOrBrand?: string;
  description: string;
  whyWeRecommend?: string;
  category: string;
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
  categories: ProductCategory[];
  loading: boolean;
  submitting: boolean;
  addingCategory: boolean;
  deletingCategory: boolean;
  error: string | null;
}

const initialState: ProductState = {
  products: [],
  categories: [],
  loading: false,
  submitting: false,
  addingCategory: false,
  deletingCategory: false,
  error: null,
};

const getAuthHeaders = () => {
  if (typeof window === 'undefined') return {};
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// ----------------------------------------------------------------------
// Product Category Thunks
// ----------------------------------------------------------------------

export const fetchProductCategories = createAsyncThunk(
  'products/fetchCategories',
  async (_, { rejectWithValue }) => {
    try {
      const res = await API.get('/product-categories');
      return res.data.categories || res.data || [];
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data?.message || err.message || 'Failed to fetch product categories'
      );
    }
  }
);

export const createProductCategory = createAsyncThunk(
  'products/createCategory',
  async (name: string, { rejectWithValue }) => {
    try {
      const res = await API.post(
        '/product-categories',
        { name: name.trim() },
        { headers: getAuthHeaders() }
      );
      return res.data.category || res.data;
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data?.message || err.message || 'Failed to create product category'
      );
    }
  }
);

export const deleteProductCategory = createAsyncThunk(
  'products/deleteCategory',
  async (id: string, { rejectWithValue }) => {
    try {
      await API.delete(`/product-categories/${id}`, {
        headers: getAuthHeaders(),
      });
      return id;
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data?.message || err.message || 'Failed to delete product category'
      );
    }
  }
);

// ----------------------------------------------------------------------
// Product Thunks
// ----------------------------------------------------------------------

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

      const qs = query.toString();
      const endpoint = qs ? `/products?${qs}` : '/products';

      const res = await API.get(endpoint);
      return res.data.products || [];
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data?.message || err.message || 'Failed to fetch products'
      );
    }
  }
);

export const createProduct = createAsyncThunk(
  'products/create',
  async (payload: Partial<Product>, { rejectWithValue }) => {
    try {
      const res = await API.post('/products', payload, {
        headers: getAuthHeaders(),
      });
      return res.data.product;
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data?.message || err.message || 'Failed to create product'
      );
    }
  }
);

export const updateProduct = createAsyncThunk(
  'products/update',
  async ({ id, data }: { id: string; data: Partial<Product> }, { rejectWithValue }) => {
    try {
      const res = await API.put(`/products/${id}`, data, {
        headers: getAuthHeaders(),
      });
      return res.data.product;
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data?.message || err.message || 'Failed to update product'
      );
    }
  }
);

export const deleteProduct = createAsyncThunk(
  'products/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      await API.delete(`/products/${id}`, {
        headers: getAuthHeaders(),
      });
      return id;
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data?.message || err.message || 'Failed to delete product'
      );
    }
  }
);

export const trackProductClick = createAsyncThunk('products/trackClick', async (id: string) => {
  try {
    await API.post(`/products/${id}/click`);
  } catch {
    // Silent fail so outbound navigation is never blocked
  }
});

// ----------------------------------------------------------------------
// Slice Definition
// ----------------------------------------------------------------------

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    clearProductError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Product Category Cases
      .addCase(fetchProductCategories.fulfilled, (state, action) => {
        state.categories = Array.isArray(action.payload) ? action.payload : [];
      })
      .addCase(createProductCategory.pending, (state) => {
        state.addingCategory = true;
        state.error = null;
      })
      .addCase(createProductCategory.fulfilled, (state, action) => {
        state.addingCategory = false;
        if (action.payload && !state.categories.some((c) => c._id === action.payload._id)) {
          state.categories.push(action.payload);
        }
      })
      .addCase(createProductCategory.rejected, (state, action) => {
        state.addingCategory = false;
        state.error = action.payload as string;
      })
      .addCase(deleteProductCategory.pending, (state) => {
        state.deletingCategory = true;
        state.error = null;
      })
      .addCase(deleteProductCategory.fulfilled, (state, action) => {
        state.deletingCategory = false;
        state.categories = state.categories.filter((c) => c._id !== action.payload);
      })
      .addCase(deleteProductCategory.rejected, (state, action) => {
        state.deletingCategory = false;
        state.error = action.payload as string;
      })

      // Product Cases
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
        state.error = null;
      })
      .addCase(createProduct.fulfilled, (state, action) => {
        state.submitting = false;
        if (action.payload) {
          state.products.unshift(action.payload);
        }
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

export const { clearProductError } = productSlice.actions;
export default productSlice.reducer;