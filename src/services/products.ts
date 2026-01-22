import api from './api';
import type { Product } from '../types';

export const productService = {
  getAllProducts: (category?: string) => {
    const params = category ? { category } : {};
    return api.get<Product[]>('/products', { params });
  },

  getProductById: (id: string) =>
    api.get<Product>(`/products/${id}`),

  createProduct: (data: Omit<Product, '_id'>) =>
    api.post<Product>('/products', data)
};
