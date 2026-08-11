import client from './client';
import { PaginatedResponse } from './customer.api';
import { StockMovement } from './product.api';

export interface StockMovementInput {
  productId: string;
  quantityChanged: number;
  movementType: 'IN' | 'OUT';
  reason: string;
}

export interface MovementFilters {
  page?: number;
  limit?: number;
  productId?: string;
  movementType?: string;
}

export const inventoryApi = {
  recordMovement: (data: StockMovementInput) =>
    client.post<{ movement: StockMovement; updatedStock: number }>('/inventory/movement', data),

  listMovements: (filters: MovementFilters = {}) =>
    client.get<PaginatedResponse<StockMovement>>('/inventory/movements', { params: filters }),

  getProductMovements: (productId: string, filters: { page?: number; limit?: number } = {}) =>
    client.get<PaginatedResponse<StockMovement>>(`/inventory/movements/${productId}`, { params: filters }),
};
