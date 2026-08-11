import { z } from 'zod';

export const createProductSchema = z.object({
  name: z.string().min(1, 'Product name is required').max(200),
  sku: z.string().min(1, 'SKU is required').max(50),
  category: z.string().min(1, 'Category is required').max(100),
  unitPrice: z.number().positive('Unit price must be positive'),
  currentStock: z.number().int().min(0, 'Stock cannot be negative').optional(),
  minStockAlert: z.number().int().min(0, 'Minimum stock alert must be non-negative').optional(),
  warehouseLocation: z.string().min(1, 'Warehouse location is required').max(200),
});

export const updateProductSchema = createProductSchema.partial();

export const stockMovementSchema = z.object({
  productId: z.string().uuid('Invalid product ID'),
  quantityChanged: z.number().int().positive('Quantity must be a positive integer'),
  movementType: z.enum(['IN', 'OUT']),
  reason: z.string().min(1, 'Reason is required'),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type StockMovementInput = z.infer<typeof stockMovementSchema>;
