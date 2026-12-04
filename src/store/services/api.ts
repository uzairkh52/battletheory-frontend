import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { RootState } from '../store';
import { getApiBaseUrl } from '@/lib/api';

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: getApiBaseUrl(),
    prepareHeaders: (headers, { getState }) => {
      const reduxToken = (getState() as RootState).auth?.token;
      const storageToken =
        typeof window !== 'undefined' ? localStorage.getItem('token') : null;

      const token = reduxToken || storageToken;

      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ['Article', 'Battle', 'News', 'User', 'Bookmark'],
  endpoints: () => ({}),
});