import client from './client';

export interface Customer {
  id: string;
  name: string;
  mobile: string;
  email: string;
  businessName: string;
  gstNumber: string | null;
  customerType: 'RETAIL' | 'WHOLESALE' | 'DISTRIBUTOR';
  address: string;
  status: 'LEAD' | 'ACTIVE' | 'INACTIVE';
  followUpDate: string | null;
  notes: string | null;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  createdBy: { id: string; name: string };
  _count?: { followUpNotes: number; challans?: number };
}

export interface FollowUpNote {
  id: string;
  customerId: string;
  note: string;
  createdById: string;
  createdAt: string;
  createdBy: { id: string; name: string };
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface CustomerFilters {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  customerType?: string;
}

export const customerApi = {
  list: (filters: CustomerFilters = {}) =>
    client.get<PaginatedResponse<Customer>>('/customers', { params: filters }),

  getById: (id: string) =>
    client.get<Customer & { followUpNotes: FollowUpNote[]; _count: { challans: number } }>(`/customers/${id}`),

  create: (data: Partial<Customer>) =>
    client.post<Customer>('/customers', data),

  update: (id: string, data: Partial<Customer>) =>
    client.put<Customer>(`/customers/${id}`, data),

  addNote: (id: string, note: string) =>
    client.post<FollowUpNote>(`/customers/${id}/notes`, { note }),

  getNotes: (id: string) =>
    client.get<FollowUpNote[]>(`/customers/${id}/notes`),
};
