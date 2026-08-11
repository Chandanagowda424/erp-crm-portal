import prisma from '../config/db';
import { AppError } from '../middleware/errorHandler';
import { getPaginationParams, createPaginatedResponse } from '../utils/pagination';
import { CreateCustomerInput, UpdateCustomerInput } from '../schemas/customer.schema';

export class CustomerService {
  async list(query: { page?: string; limit?: string; search?: string; status?: string; customerType?: string }) {
    const { page, limit, skip } = getPaginationParams(query);

    const where: any = {};

    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { email: { contains: query.search, mode: 'insensitive' } },
        { businessName: { contains: query.search, mode: 'insensitive' } },
        { mobile: { contains: query.search } },
      ];
    }

    if (query.status) {
      where.status = query.status;
    }

    if (query.customerType) {
      where.customerType = query.customerType;
    }

    const [customers, total] = await Promise.all([
      prisma.customer.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          createdBy: {
            select: { id: true, name: true },
          },
          _count: {
            select: { followUpNotes: true },
          },
        },
      }),
      prisma.customer.count({ where }),
    ]);

    return createPaginatedResponse(customers, total, { page, limit, skip });
  }

  async getById(id: string) {
    const customer = await prisma.customer.findUnique({
      where: { id },
      include: {
        createdBy: {
          select: { id: true, name: true },
        },
        followUpNotes: {
          orderBy: { createdAt: 'desc' },
          include: {
            createdBy: {
              select: { id: true, name: true },
            },
          },
        },
        _count: {
          select: { challans: true },
        },
      },
    });

    if (!customer) {
      throw new AppError('Customer not found.', 404);
    }

    return customer;
  }

  async create(data: CreateCustomerInput, userId: string) {
    const customer = await prisma.customer.create({
      data: {
        ...data,
        followUpDate: data.followUpDate ? new Date(data.followUpDate) : null,
        createdById: userId,
      },
      include: {
        createdBy: {
          select: { id: true, name: true },
        },
      },
    });

    return customer;
  }

  async update(id: string, data: UpdateCustomerInput) {
    const existing = await prisma.customer.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError('Customer not found.', 404);
    }

    const customer = await prisma.customer.update({
      where: { id },
      data: {
        ...data,
        followUpDate: data.followUpDate !== undefined
          ? (data.followUpDate ? new Date(data.followUpDate) : null)
          : undefined,
      },
      include: {
        createdBy: {
          select: { id: true, name: true },
        },
      },
    });

    return customer;
  }

  async addNote(customerId: string, note: string, userId: string) {
    const customer = await prisma.customer.findUnique({ where: { id: customerId } });
    if (!customer) {
      throw new AppError('Customer not found.', 404);
    }

    const followUpNote = await prisma.followUpNote.create({
      data: {
        customerId,
        note,
        createdById: userId,
      },
      include: {
        createdBy: {
          select: { id: true, name: true },
        },
      },
    });

    return followUpNote;
  }

  async getNotes(customerId: string) {
    const customer = await prisma.customer.findUnique({ where: { id: customerId } });
    if (!customer) {
      throw new AppError('Customer not found.', 404);
    }

    const notes = await prisma.followUpNote.findMany({
      where: { customerId },
      orderBy: { createdAt: 'desc' },
      include: {
        createdBy: {
          select: { id: true, name: true },
        },
      },
    });

    return notes;
  }
}

export const customerService = new CustomerService();
