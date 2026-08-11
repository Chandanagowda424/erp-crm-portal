import { PrismaClient, Role, CustomerType, CustomerStatus, MovementType } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Clear existing data
  await prisma.challanItem.deleteMany();
  await prisma.challan.deleteMany();
  await prisma.stockMovement.deleteMany();
  await prisma.followUpNote.deleteMany();
  await prisma.product.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash('password123', 10);

  // Create users for each role
  const admin = await prisma.user.create({
    data: {
      email: 'admin@erpcrm.com',
      passwordHash,
      name: 'Rajesh Kumar',
      role: Role.ADMIN,
    },
  });

  const sales = await prisma.user.create({
    data: {
      email: 'sales@erpcrm.com',
      passwordHash,
      name: 'Priya Sharma',
      role: Role.SALES,
    },
  });

  const warehouse = await prisma.user.create({
    data: {
      email: 'warehouse@erpcrm.com',
      passwordHash,
      name: 'Amit Patel',
      role: Role.WAREHOUSE,
    },
  });

  const accounts = await prisma.user.create({
    data: {
      email: 'accounts@erpcrm.com',
      passwordHash,
      name: 'Sneha Gupta',
      role: Role.ACCOUNTS,
    },
  });

  console.log('✅ Users created');

  // Create sample customers
  const customers = await Promise.all([
    prisma.customer.create({
      data: {
        name: 'Vikram Singh',
        mobile: '9876543210',
        email: 'vikram@techsolutions.com',
        businessName: 'Tech Solutions Pvt Ltd',
        gstNumber: '27AABCU9603R1ZM',
        customerType: CustomerType.WHOLESALE,
        address: '123 MG Road, Pune, Maharashtra 411001',
        status: CustomerStatus.ACTIVE,
        followUpDate: new Date('2026-08-20'),
        notes: 'Key wholesale client, prefers bulk orders',
        createdById: sales.id,
      },
    }),
    prisma.customer.create({
      data: {
        name: 'Meena Iyer',
        mobile: '9876543211',
        email: 'meena@retailhub.in',
        businessName: 'Retail Hub',
        customerType: CustomerType.RETAIL,
        address: '45 Anna Salai, Chennai, Tamil Nadu 600002',
        status: CustomerStatus.ACTIVE,
        createdById: sales.id,
      },
    }),
    prisma.customer.create({
      data: {
        name: 'Arjun Reddy',
        mobile: '9876543212',
        email: 'arjun@distroking.com',
        businessName: 'Distro King Enterprises',
        gstNumber: '36AABCD1234F1ZP',
        customerType: CustomerType.DISTRIBUTOR,
        address: '78 Banjara Hills, Hyderabad, Telangana 500034',
        status: CustomerStatus.LEAD,
        followUpDate: new Date('2026-08-15'),
        notes: 'Interested in distribution partnership, follow up next week',
        createdById: sales.id,
      },
    }),
    prisma.customer.create({
      data: {
        name: 'Kavita Joshi',
        mobile: '9876543213',
        email: 'kavita@quickmart.in',
        businessName: 'Quick Mart',
        customerType: CustomerType.RETAIL,
        address: '12 FC Road, Pune, Maharashtra 411005',
        status: CustomerStatus.INACTIVE,
        createdById: admin.id,
      },
    }),
    prisma.customer.create({
      data: {
        name: 'Rahul Mehta',
        mobile: '9876543214',
        email: 'rahul@megadist.com',
        businessName: 'Mega Distributors',
        gstNumber: '24AABCM5678G1ZK',
        customerType: CustomerType.WHOLESALE,
        address: '56 CG Road, Ahmedabad, Gujarat 380006',
        status: CustomerStatus.ACTIVE,
        followUpDate: new Date('2026-08-25'),
        createdById: sales.id,
      },
    }),
  ]);

  console.log('✅ Customers created');

  // Add follow-up notes
  await prisma.followUpNote.createMany({
    data: [
      {
        customerId: customers[0].id,
        note: 'Discussed Q3 bulk order. Client interested in 500 units of electronics.',
        createdById: sales.id,
      },
      {
        customerId: customers[0].id,
        note: 'Sent revised quotation with 15% bulk discount.',
        createdById: sales.id,
      },
      {
        customerId: customers[2].id,
        note: 'Initial call - interested in distribution for South India region.',
        createdById: sales.id,
      },
    ],
  });

  console.log('✅ Follow-up notes created');

  // Create sample products
  const products = await Promise.all([
    prisma.product.create({
      data: {
        name: 'Wireless Bluetooth Earbuds',
        sku: 'ELEC-WBE-001',
        category: 'Electronics',
        unitPrice: 1499.00,
        currentStock: 250,
        minStockAlert: 50,
        warehouseLocation: 'Warehouse A - Rack 3',
        createdById: warehouse.id,
      },
    }),
    prisma.product.create({
      data: {
        name: 'USB-C Charging Cable 1m',
        sku: 'ELEC-UCC-002',
        category: 'Electronics',
        unitPrice: 299.00,
        currentStock: 1000,
        minStockAlert: 200,
        warehouseLocation: 'Warehouse A - Rack 5',
        createdById: warehouse.id,
      },
    }),
    prisma.product.create({
      data: {
        name: 'Laptop Stand Aluminum',
        sku: 'ACC-LSA-001',
        category: 'Accessories',
        unitPrice: 2499.00,
        currentStock: 45,
        minStockAlert: 20,
        warehouseLocation: 'Warehouse B - Rack 1',
        createdById: warehouse.id,
      },
    }),
    prisma.product.create({
      data: {
        name: 'Mechanical Keyboard RGB',
        sku: 'ELEC-MKR-003',
        category: 'Electronics',
        unitPrice: 3999.00,
        currentStock: 80,
        minStockAlert: 25,
        warehouseLocation: 'Warehouse A - Rack 7',
        createdById: warehouse.id,
      },
    }),
    prisma.product.create({
      data: {
        name: 'Office Chair Ergonomic',
        sku: 'FURN-OCE-001',
        category: 'Furniture',
        unitPrice: 12999.00,
        currentStock: 15,
        minStockAlert: 10,
        warehouseLocation: 'Warehouse C - Section 2',
        createdById: admin.id,
      },
    }),
    prisma.product.create({
      data: {
        name: 'Desk Organizer Set',
        sku: 'ACC-DOS-002',
        category: 'Accessories',
        unitPrice: 799.00,
        currentStock: 5,
        minStockAlert: 30,
        warehouseLocation: 'Warehouse B - Rack 4',
        createdById: warehouse.id,
      },
    }),
    prisma.product.create({
      data: {
        name: 'Webcam HD 1080p',
        sku: 'ELEC-WHD-004',
        category: 'Electronics',
        unitPrice: 2199.00,
        currentStock: 120,
        minStockAlert: 30,
        warehouseLocation: 'Warehouse A - Rack 2',
        createdById: warehouse.id,
      },
    }),
    prisma.product.create({
      data: {
        name: 'Mousepad XL Gaming',
        sku: 'ACC-MXG-003',
        category: 'Accessories',
        unitPrice: 599.00,
        currentStock: 300,
        minStockAlert: 50,
        warehouseLocation: 'Warehouse B - Rack 6',
        createdById: warehouse.id,
      },
    }),
  ]);

  console.log('✅ Products created');

  // Create stock movement history
  await prisma.stockMovement.createMany({
    data: [
      {
        productId: products[0].id,
        quantityChanged: 300,
        movementType: MovementType.IN,
        reason: 'Initial stock purchase from supplier',
        createdById: warehouse.id,
      },
      {
        productId: products[0].id,
        quantityChanged: 50,
        movementType: MovementType.OUT,
        reason: 'Sold to Tech Solutions Pvt Ltd',
        createdById: sales.id,
      },
      {
        productId: products[1].id,
        quantityChanged: 1000,
        movementType: MovementType.IN,
        reason: 'Bulk purchase from manufacturer',
        createdById: warehouse.id,
      },
      {
        productId: products[5].id,
        quantityChanged: 50,
        movementType: MovementType.IN,
        reason: 'Restocking from supplier',
        createdById: warehouse.id,
      },
      {
        productId: products[5].id,
        quantityChanged: 45,
        movementType: MovementType.OUT,
        reason: 'Distributed to retailers',
        createdById: sales.id,
      },
    ],
  });

  console.log('✅ Stock movements created');

  // Create sample challans
  const challan1 = await prisma.challan.create({
    data: {
      challanNumber: 'CHN-2026-0001',
      customerId: customers[0].id,
      totalQuantity: 25,
      totalAmount: 25 * 1499.00,
      status: 'CONFIRMED',
      createdById: sales.id,
      items: {
        create: [
          {
            productId: products[0].id,
            productNameSnapshot: 'Wireless Bluetooth Earbuds',
            productSkuSnapshot: 'ELEC-WBE-001',
            productPriceSnapshot: 1499.00,
            quantity: 25,
            lineTotal: 25 * 1499.00,
          },
        ],
      },
    },
  });

  const challan2 = await prisma.challan.create({
    data: {
      challanNumber: 'CHN-2026-0002',
      customerId: customers[1].id,
      totalQuantity: 15,
      totalAmount: 10 * 299.00 + 5 * 2499.00,
      status: 'DRAFT',
      createdById: sales.id,
      items: {
        create: [
          {
            productId: products[1].id,
            productNameSnapshot: 'USB-C Charging Cable 1m',
            productSkuSnapshot: 'ELEC-UCC-002',
            productPriceSnapshot: 299.00,
            quantity: 10,
            lineTotal: 10 * 299.00,
          },
          {
            productId: products[2].id,
            productNameSnapshot: 'Laptop Stand Aluminum',
            productSkuSnapshot: 'ACC-LSA-001',
            productPriceSnapshot: 2499.00,
            quantity: 5,
            lineTotal: 5 * 2499.00,
          },
        ],
      },
    },
  });

  console.log('✅ Challans created');

  console.log('\n🎉 Seed completed successfully!');
  console.log('\n📋 Test Login Credentials:');
  console.log('   Admin:     admin@erpcrm.com     / password123');
  console.log('   Sales:     sales@erpcrm.com     / password123');
  console.log('   Warehouse: warehouse@erpcrm.com / password123');
  console.log('   Accounts:  accounts@erpcrm.com  / password123');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
