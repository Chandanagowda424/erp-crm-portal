import client from './client';
import { PaginatedResponse } from './customer.api';

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  unitPrice: number;
  currentStock: number;
  minStockAlert: number;
  warehouseLocation: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  createdBy: { id: string; name: string };
}

export interface StockMovement {
  id: string;
  productId: string;
  quantityChanged: number;
  movementType: 'IN' | 'OUT';
  reason: string;
  createdById: string;
  createdAt: string;
  product?: { id: string; name: string; sku: string };
  createdBy: { id: string; name: string };
}

export interface ProductFilters {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
}

export const productApi = {
  list: (filters: ProductFilters = {}) =>
    client.get<PaginatedResponse<Product>>('/products', { params: filters }),

  getById: (id: string) =>
    client.get<Product & { stockMovements: StockMovement[] }>(`/products/${id}`),

  create: (data: Partial<Product>) =>
    client.post<Product>('/products', data),

  update: (id: string, data: Partial<Product>) =>
    client.put<Product>(`/products/${id}`, data),

  getLowStock: () =>
    client.get<Product[]>('/products/low-stock'),

  getCategories: () =>
    client.get<string[]>('/products/categories'),
};
