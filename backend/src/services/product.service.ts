import prisma from '../config/db';
import { AppError } from '../middleware/errorHandler';
import { getPaginationParams, createPaginatedResponse } from '../utils/pagination';
import { CreateProductInput, UpdateProductInput } from '../schemas/product.schema';

export class ProductService {
  async list(query: { page?: string; limit?: string; search?: string; category?: string }) {
    const { page, limit, skip } = getPaginationParams(query);

    const where: any = {};

    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { sku: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    if (query.category) {
      where.category = query.category;
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          createdBy: {
            select: { id: true, name: true },
          },
        },
      }),
      prisma.product.count({ where }),
    ]);

    return createPaginatedResponse(products, total, { page, limit, skip });
  }

  async getById(id: string) {
    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        createdBy: {
          select: { id: true, name: true },
        },
        stockMovements: {
          orderBy: { createdAt: 'desc' },
          take: 20,
          include: {
            createdBy: {
              select: { id: true, name: true },
            },
          },
        },
      },
    });

    if (!product) {
      throw new AppError('Product not found.', 404);
    }

    return product;
  }

  async create(data: CreateProductInput, userId: string) {
    // Check SKU uniqueness
    const existing = await prisma.product.findUnique({ where: { sku: data.sku } });
    if (existing) {
      throw new AppError('A product with this SKU already exists.', 409);
    }

    const product = await prisma.product.create({
      data: {
        ...data,
        createdById: userId,
      },
      include: {
        createdBy: {
          select: { id: true, name: true },
        },
      },
    });

    // Create initial stock movement if stock > 0
    if (product.currentStock > 0) {
      await prisma.stockMovement.create({
        data: {
          productId: product.id,
          quantityChanged: product.currentStock,
          movementType: 'IN',
          reason: 'Initial stock on product creation',
          createdById: userId,
        },
      });
    }

    return product;
  }

  async update(id: string, data: UpdateProductInput) {
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError('Product not found.', 404);
    }

    // If SKU is being changed, check uniqueness
    if (data.sku && data.sku !== existing.sku) {
      const skuExists = await prisma.product.findUnique({ where: { sku: data.sku } });
      if (skuExists) {
        throw new AppError('A product with this SKU already exists.', 409);
      }
    }

    // Don't allow direct stock update via product edit — use stock movements
    const { currentStock, ...updateData } = data;

    const product = await prisma.product.update({
      where: { id },
      data: updateData,
      include: {
        createdBy: {
          select: { id: true, name: true },
        },
      },
    });

    return product;
  }

  async getLowStock() {
    // Use raw query to compare two columns (Prisma doesn't support column-to-column comparison)
    const lowStockIds: { id: string }[] = await prisma.$queryRaw`
      SELECT id FROM products WHERE current_stock <= min_stock_alert ORDER BY current_stock ASC
    `;

    if (lowStockIds.length === 0) return [];

    const products = await prisma.product.findMany({
      where: {
        id: { in: lowStockIds.map(r => r.id) },
      },
      orderBy: { currentStock: 'asc' },
      include: {
        createdBy: {
          select: { id: true, name: true },
        },
      },
    });

    return products;
  }

  async getCategories() {
    const categories = await prisma.product.findMany({
      select: { category: true },
      distinct: ['category'],
      orderBy: { category: 'asc' },
    });
    return categories.map((c) => c.category);
  }
}

export const productService = new ProductService();
