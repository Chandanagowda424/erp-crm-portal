import prisma from '../config/db';
import { AppError } from '../middleware/errorHandler';
import { getPaginationParams, createPaginatedResponse } from '../utils/pagination';
import { CreateChallanInput, UpdateChallanInput } from '../schemas/challan.schema';

export class ChallanService {
  private async generateChallanNumber(): Promise<string> {
    const year = new Date().getFullYear();
    const lastChallan = await prisma.challan.findFirst({
      where: {
        challanNumber: {
          startsWith: `CHN-${year}`,
        },
      },
      orderBy: { challanNumber: 'desc' },
    });

    let nextNum = 1;
    if (lastChallan) {
      const parts = lastChallan.challanNumber.split('-');
      nextNum = parseInt(parts[2], 10) + 1;
    }

    return `CHN-${year}-${String(nextNum).padStart(4, '0')}`;
  }

  async list(query: { page?: string; limit?: string; status?: string; customerId?: string }) {
    const { page, limit, skip } = getPaginationParams(query);

    const where: any = {};

    if (query.status) {
      where.status = query.status;
    }

    if (query.customerId) {
      where.customerId = query.customerId;
    }

    const [challans, total] = await Promise.all([
      prisma.challan.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          customer: {
            select: { id: true, name: true, businessName: true },
          },
          createdBy: {
            select: { id: true, name: true },
          },
          _count: {
            select: { items: true },
          },
        },
      }),
      prisma.challan.count({ where }),
    ]);

    return createPaginatedResponse(challans, total, { page, limit, skip });
  }

  async getById(id: string) {
    const challan = await prisma.challan.findUnique({
      where: { id },
      include: {
        customer: true,
        createdBy: {
          select: { id: true, name: true, role: true },
        },
        items: {
          include: {
            product: {
              select: { id: true, name: true, currentStock: true },
            },
          },
        },
      },
    });

    if (!challan) {
      throw new AppError('Challan not found.', 404);
    }

    return challan;
  }

  async create(data: CreateChallanInput, userId: string) {
    // Fetch all products to snapshot their data
    const productIds = data.items.map((item) => item.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } },
    });

    // Validate all products exist
    for (const item of data.items) {
      const product = products.find((p) => p.id === item.productId);
      if (!product) {
        throw new AppError(`Product with ID ${item.productId} not found.`, 404);
      }
    }

    // If status is CONFIRMED, validate stock
    if (data.status === 'CONFIRMED') {
      const insufficientStock: string[] = [];
      for (const item of data.items) {
        const product = products.find((p) => p.id === item.productId)!;
        if (product.currentStock < item.quantity) {
          insufficientStock.push(
            `${product.name} (${product.sku}): Available ${product.currentStock}, Requested ${item.quantity}`
          );
        }
      }
      if (insufficientStock.length > 0) {
        throw new AppError(
          `Insufficient stock for: ${insufficientStock.join('; ')}`,
          400
        );
      }
    }

    const challanNumber = await this.generateChallanNumber();

    // Calculate totals
    let totalQuantity = 0;
    let totalAmount = 0;
    const challanItems = data.items.map((item) => {
      const product = products.find((p) => p.id === item.productId)!;
      const lineTotal = product.unitPrice * item.quantity;
      totalQuantity += item.quantity;
      totalAmount += lineTotal;
      return {
        productId: item.productId,
        productNameSnapshot: product.name,
        productSkuSnapshot: product.sku,
        productPriceSnapshot: product.unitPrice,
        quantity: item.quantity,
        lineTotal,
      };
    });

    // Use transaction for CONFIRMED challans
    if (data.status === 'CONFIRMED') {
      const challan = await prisma.$transaction(async (tx) => {
        // Create challan
        const newChallan = await tx.challan.create({
          data: {
            challanNumber,
            customerId: data.customerId,
            totalQuantity,
            totalAmount,
            status: 'CONFIRMED',
            createdById: userId,
            items: {
              create: challanItems,
            },
          },
          include: {
            customer: { select: { id: true, name: true, businessName: true } },
            createdBy: { select: { id: true, name: true } },
            items: true,
          },
        });

        // Reduce stock and create movement logs
        for (const item of data.items) {
          await tx.product.update({
            where: { id: item.productId },
            data: {
              currentStock: { decrement: item.quantity },
            },
          });

          await tx.stockMovement.create({
            data: {
              productId: item.productId,
              quantityChanged: item.quantity,
              movementType: 'OUT',
              reason: `Sales Challan ${challanNumber}`,
              createdById: userId,
            },
          });
        }

        return newChallan;
      });

      return challan;
    }

    // DRAFT challan — no stock changes
    const challan = await prisma.challan.create({
      data: {
        challanNumber,
        customerId: data.customerId,
        totalQuantity,
        totalAmount,
        status: 'DRAFT',
        createdById: userId,
        items: {
          create: challanItems,
        },
      },
      include: {
        customer: { select: { id: true, name: true, businessName: true } },
        createdBy: { select: { id: true, name: true } },
        items: true,
      },
    });

    return challan;
  }

  async update(id: string, data: UpdateChallanInput, userId: string) {
    const existing = await prisma.challan.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!existing) {
      throw new AppError('Challan not found.', 404);
    }

    if (existing.status !== 'DRAFT') {
      throw new AppError('Only draft challans can be updated.', 400);
    }

    // If items are being updated, recalculate
    if (data.items) {
      const productIds = data.items.map((item) => item.productId);
      const products = await prisma.product.findMany({
        where: { id: { in: productIds } },
      });

      for (const item of data.items) {
        const product = products.find((p) => p.id === item.productId);
        if (!product) {
          throw new AppError(`Product with ID ${item.productId} not found.`, 404);
        }
      }

      let totalQuantity = 0;
      let totalAmount = 0;
      const challanItems = data.items.map((item) => {
        const product = products.find((p) => p.id === item.productId)!;
        const lineTotal = product.unitPrice * item.quantity;
        totalQuantity += item.quantity;
        totalAmount += lineTotal;
        return {
          productId: item.productId,
          productNameSnapshot: product.name,
          productSkuSnapshot: product.sku,
          productPriceSnapshot: product.unitPrice,
          quantity: item.quantity,
          lineTotal,
        };
      });

      // Delete old items and create new
      const challan = await prisma.$transaction(async (tx) => {
        await tx.challanItem.deleteMany({ where: { challanId: id } });

        return tx.challan.update({
          where: { id },
          data: {
            customerId: data.customerId,
            totalQuantity,
            totalAmount,
            items: {
              create: challanItems,
            },
          },
          include: {
            customer: { select: { id: true, name: true, businessName: true } },
            createdBy: { select: { id: true, name: true } },
            items: true,
          },
        });
      });

      return challan;
    }

    // Only update customer if provided
    const challan = await prisma.challan.update({
      where: { id },
      data: {
        customerId: data.customerId,
      },
      include: {
        customer: { select: { id: true, name: true, businessName: true } },
        createdBy: { select: { id: true, name: true } },
        items: true,
      },
    });

    return challan;
  }

  async confirm(id: string, userId: string) {
    const challan = await prisma.challan.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!challan) {
      throw new AppError('Challan not found.', 404);
    }

    if (challan.status !== 'DRAFT') {
      throw new AppError('Only draft challans can be confirmed.', 400);
    }

    // Validate stock for all items
    const productIds = challan.items.map((item) => item.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } },
    });

    const insufficientStock: string[] = [];
    for (const item of challan.items) {
      const product = products.find((p) => p.id === item.productId);
      if (!product) {
        insufficientStock.push(`Product ${item.productNameSnapshot} no longer exists`);
        continue;
      }
      if (product.currentStock < item.quantity) {
        insufficientStock.push(
          `${item.productNameSnapshot} (${item.productSkuSnapshot}): Available ${product.currentStock}, Required ${item.quantity}`
        );
      }
    }

    if (insufficientStock.length > 0) {
      throw new AppError(
        `Insufficient stock for: ${insufficientStock.join('; ')}`,
        400
      );
    }

    // Transaction: confirm challan + reduce stock + create movement logs
    const confirmed = await prisma.$transaction(async (tx) => {
      const updatedChallan = await tx.challan.update({
        where: { id },
        data: { status: 'CONFIRMED' },
        include: {
          customer: { select: { id: true, name: true, businessName: true } },
          createdBy: { select: { id: true, name: true } },
          items: true,
        },
      });

      for (const item of challan.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            currentStock: { decrement: item.quantity },
          },
        });

        await tx.stockMovement.create({
          data: {
            productId: item.productId,
            quantityChanged: item.quantity,
            movementType: 'OUT',
            reason: `Sales Challan ${challan.challanNumber} confirmed`,
            createdById: userId,
          },
        });
      }

      return updatedChallan;
    });

    return confirmed;
  }

  async cancel(id: string) {
    const challan = await prisma.challan.findUnique({
      where: { id },
    });

    if (!challan) {
      throw new AppError('Challan not found.', 404);
    }

    if (challan.status === 'CANCELLED') {
      throw new AppError('Challan is already cancelled.', 400);
    }

    const cancelled = await prisma.challan.update({
      where: { id },
      data: { status: 'CANCELLED' },
      include: {
        customer: { select: { id: true, name: true, businessName: true } },
        createdBy: { select: { id: true, name: true } },
        items: true,
      },
    });

    return cancelled;
  }
}

export const challanService = new ChallanService();
