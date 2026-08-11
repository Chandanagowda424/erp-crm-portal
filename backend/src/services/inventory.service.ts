import prisma from '../config/db';
import { AppError } from '../middleware/errorHandler';
import { getPaginationParams, createPaginatedResponse } from '../utils/pagination';
import { StockMovementInput } from '../schemas/product.schema';

export class InventoryService {
  async recordMovement(data: StockMovementInput, userId: string) {
    const product = await prisma.product.findUnique({
      where: { id: data.productId },
    });

    if (!product) {
      throw new AppError('Product not found.', 404);
    }

    // Check stock for OUT movements
    if (data.movementType === 'OUT') {
      if (product.currentStock < data.quantityChanged) {
        throw new AppError(
          `Insufficient stock. Available: ${product.currentStock}, Requested: ${data.quantityChanged}`,
          400
        );
      }
    }

    // Use transaction to ensure atomicity
    const result = await prisma.$transaction(async (tx) => {
      // Update product stock
      const stockChange = data.movementType === 'IN' ? data.quantityChanged : -data.quantityChanged;
      
      const updatedProduct = await tx.product.update({
        where: { id: data.productId },
        data: {
          currentStock: {
            increment: stockChange,
          },
        },
      });

      // Create movement log
      const movement = await tx.stockMovement.create({
        data: {
          productId: data.productId,
          quantityChanged: data.quantityChanged,
          movementType: data.movementType,
          reason: data.reason,
          createdById: userId,
        },
        include: {
          product: {
            select: { id: true, name: true, sku: true, currentStock: true },
          },
          createdBy: {
            select: { id: true, name: true },
          },
        },
      });

      return { movement, updatedStock: updatedProduct.currentStock };
    });

    return result;
  }

  async listMovements(query: { page?: string; limit?: string; productId?: string; movementType?: string }) {
    const { page, limit, skip } = getPaginationParams(query);

    const where: any = {};

    if (query.productId) {
      where.productId = query.productId;
    }

    if (query.movementType) {
      where.movementType = query.movementType;
    }

    const [movements, total] = await Promise.all([
      prisma.stockMovement.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          product: {
            select: { id: true, name: true, sku: true },
          },
          createdBy: {
            select: { id: true, name: true },
          },
        },
      }),
      prisma.stockMovement.count({ where }),
    ]);

    return createPaginatedResponse(movements, total, { page, limit, skip });
  }

  async getProductMovements(productId: string, query: { page?: string; limit?: string }) {
    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) {
      throw new AppError('Product not found.', 404);
    }

    const { page, limit, skip } = getPaginationParams(query);

    const [movements, total] = await Promise.all([
      prisma.stockMovement.findMany({
        where: { productId },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          createdBy: {
            select: { id: true, name: true },
          },
        },
      }),
      prisma.stockMovement.count({ where: { productId } }),
    ]);

    return createPaginatedResponse(movements, total, { page, limit, skip });
  }
}

export const inventoryService = new InventoryService();
