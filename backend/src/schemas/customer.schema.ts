import { z } from 'zod';

export const createCustomerSchema = z.object({
  name: z.string().min(1, 'Customer name is required').max(100),
  mobile: z.string().min(10, 'Mobile number must be at least 10 digits').max(15),
  email: z.string().email('Invalid email format'),
  businessName: z.string().min(1, 'Business name is required').max(200),
  gstNumber: z.string().max(15).optional().nullable(),
  customerType: z.enum(['RETAIL', 'WHOLESALE', 'DISTRIBUTOR']),
  address: z.string().min(1, 'Address is required'),
  status: z.enum(['LEAD', 'ACTIVE', 'INACTIVE']).optional(),
  followUpDate: z.string().datetime().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export const updateCustomerSchema = createCustomerSchema.partial();

export const addFollowUpNoteSchema = z.object({
  note: z.string().min(1, 'Note content is required'),
});

export type CreateCustomerInput = z.infer<typeof createCustomerSchema>;
export type UpdateCustomerInput = z.infer<typeof updateCustomerSchema>;
export type AddFollowUpNoteInput = z.infer<typeof addFollowUpNoteSchema>;
