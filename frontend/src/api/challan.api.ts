import client from './client';
import { PaginatedResponse } from './customer.api';

export interface ChallanItem {
  id: string;
  challanId: string;
  productId: string;
  productNameSnapshot: string;
  productSkuSnapshot: string;
  productPriceSnapshot: number;
  quantity: number;
  lineTotal: number;
  product?: { id: string; name: string; currentStock: number };
}

export interface Challan {
  id: string;
  challanNumber: string;
  customerId: string;
  totalQuantity: number;
  totalAmount: number;
  status: 'DRAFT' | 'CONFIRMED' | 'CANCELLED';
  createdById: string;
  createdAt: string;
  updatedAt: string;
  customer: { id: string; name: string; businessName: string };
  createdBy: { id: string; name: string; role?: string };
  items: ChallanItem[];
  _count?: { items: number };
}

export interface ChallanInput {
  customerId: string;
  items: { productId: string; quantity: number }[];
  status?: 'DRAFT' | 'CONFIRMED';
}

export interface ChallanFilters {
  page?: number;
  limit?: number;
  status?: string;
  customerId?: string;
}

export const challanApi = {
  list: (filters: ChallanFilters = {}) =>
    client.get<PaginatedResponse<Challan>>('/challans', { params: filters }),

  getById: (id: string) =>
    client.get<Challan>(`/challans/${id}`),

  create: (data: ChallanInput) =>
    client.post<Challan>('/challans', data),

  update: (id: string, data: Partial<ChallanInput>) =>
    client.put<Challan>(`/challans/${id}`, data),

  confirm: (id: string) =>
    client.patch<Challan>(`/challans/${id}/confirm`),

  cancel: (id: string) =>
    client.patch<Challan>(`/challans/${id}/cancel`),

  downloadPDF: (id: string) =>
    client.get(`/challans/${id}/pdf`, { responseType: 'blob' }),
};
