# Mini ERP + CRM Operations Portal

A full-stack ERP/CRM system for wholesale/distribution companies. Manage customers, products, inventory, and sales challans with role-based access control.

![Tech Stack](https://img.shields.io/badge/Node.js-v20-green) ![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue) ![React](https://img.shields.io/badge/React-19-61dafb) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791) ![Prisma](https://img.shields.io/badge/Prisma-6-2D3748)

## Architecture Overview

```
┌─────────────────────────────────────────────────┐
│                    Frontend                      │
│          React + TypeScript + Vite               │
│     (SPA with React Router, Axios, CSS)          │
└────────────────────┬────────────────────────────┘
                     │ HTTP/REST (JSON)
┌────────────────────▼────────────────────────────┐
│                    Backend                       │
│      Express.js + TypeScript + Prisma            │
│   (JWT Auth, Zod Validation, Role Guards)        │
└────────────────────┬────────────────────────────┘
                     │ Prisma ORM
┌────────────────────▼────────────────────────────┐
│                  Database                        │
│              PostgreSQL 16                       │
│   (7 tables: users, customers, products, etc.)   │
└─────────────────────────────────────────────────┘
```

### Backend Architecture
- **Controller → Service → Prisma** layered architecture
- **JWT-based authentication** with role-based authorization middleware
- **Zod schema validation** on all request bodies
- **Database transactions** for stock-critical operations (challan confirmation)
- **Product snapshots** in challan items for historical accuracy
- **Global error handler** with structured error responses

### Frontend Architecture
- **React SPA** with client-side routing (React Router v6)
- **AuthContext** for JWT state management with localStorage persistence
- **ToastContext** for notification system
- **Axios interceptors** for automatic token injection and 401 handling
- **Role-aware UI** — sidebar menu and page access filtered by user role

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend Runtime | Node.js + TypeScript |
| Backend Framework | Express.js |
| ORM | Prisma |
| Database | PostgreSQL |
| Auth | JWT (jsonwebtoken + bcryptjs) |
| Validation | Zod |
| Frontend | React + TypeScript (Vite) |
| Styling | Vanilla CSS (custom design system) |
| HTTP Client | Axios |
| Containerization | Docker + Docker Compose |

## Core Modules

### 1. Authentication & Roles
- JWT-based login with bcrypt password hashing
- Four roles: **Admin**, **Sales**, **Warehouse**, **Accounts**
- Middleware-based route protection and role guards

### 2. Customer CRM
- Full CRUD for customers with search, filter, and pagination
- Customer types: Retail, Wholesale, Distributor
- Status tracking: Lead, Active, Inactive
- Follow-up date management
- Follow-up notes timeline (add notes per customer)

### 3. Product & Inventory
- Product management with SKU, category, pricing
- Stock tracking with minimum alert thresholds
- Stock movement logging (IN/OUT) with reason tracking
- Low-stock alerts dashboard widget
- Transactional stock updates (atomic operations)

### 4. Sales Challans
- Create challans with multiple product line items
- Auto-generated challan numbers (CHN-YYYY-NNNN)
- Save as Draft or Confirm directly
- **Confirmation flow**: validates stock → deducts stock → creates movement logs (all in DB transaction)
- Product data snapshots (name, SKU, price) preserved in challan items
- Stock never goes negative — proper error messages on insufficient stock

## Role-Based Access Matrix

| Feature | Admin | Sales | Warehouse | Accounts |
|---------|:-----:|:-----:|:---------:|:--------:|
| Dashboard | ✅ | ✅ | ✅ | ✅ |
| Customer CRM | ✅ | ✅ | ❌ | ❌ |
| Products (view) | ✅ | ✅ | ✅ | ✅ |
| Products (manage) | ✅ | ❌ | ✅ | ❌ |
| Stock Movements | ✅ | ❌ | ✅ | ❌ |
| Challans (create) | ✅ | ✅ | ❌ | ❌ |
| Challans (view) | ✅ | ✅ | ❌ | ✅ |
| Challans (cancel) | ✅ | ❌ | ❌ | ❌ |

## Setup Instructions

### Prerequisites
- Node.js >= 18
- PostgreSQL (local or cloud — e.g., Neon, Supabase)
- npm

### 1. Clone Repository
```bash
git clone <repo-url>
cd erp-crm
```

### 2. Backend Setup
```bash
cd backend
npm install

# Copy environment file and update DATABASE_URL
cp .env.example .env
# Edit .env with your PostgreSQL connection string

# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma db push

# Seed database with sample data
npx tsx prisma/seed.ts

# Start development server
npm run dev
```

The backend will start at `http://localhost:3000`.

### 3. Frontend Setup
```bash
cd frontend
npm install

# Start development server
npm run dev
```

The frontend will start at `http://localhost:5173`.

### 4. Docker Setup (Alternative)
```bash
# From project root
docker-compose up --build
```

This starts PostgreSQL, backend, and frontend containers.

## Environment Variables

### Backend (`backend/.env`)
| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | Required |
| `JWT_SECRET` | Secret key for JWT signing | Required |
| `JWT_EXPIRES_IN` | Token expiration time | `24h` |
| `PORT` | Server port | `3000` |
| `NODE_ENV` | Environment mode | `development` |
| `FRONTEND_URL` | Frontend URL for CORS | `http://localhost:5173` |

### Frontend (`frontend/.env`)
| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API base URL | `http://localhost:3000/api` |

## Test Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@erpcrm.com | password123 |
| Sales | sales@erpcrm.com | password123 |
| Warehouse | warehouse@erpcrm.com | password123 |
| Accounts | accounts@erpcrm.com | password123 |

## API Documentation

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login with email/password |
| GET | `/api/auth/me` | Get current user profile |

### Customers
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/customers?page=1&limit=10&search=&status=&customerType=` | List customers |
| GET | `/api/customers/:id` | Get customer detail |
| POST | `/api/customers` | Create customer |
| PUT | `/api/customers/:id` | Update customer |
| POST | `/api/customers/:id/notes` | Add follow-up note |
| GET | `/api/customers/:id/notes` | Get follow-up notes |

### Products
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/products?page=1&limit=10&search=&category=` | List products |
| GET | `/api/products/:id` | Get product detail |
| POST | `/api/products` | Create product |
| PUT | `/api/products/:id` | Update product |
| GET | `/api/products/low-stock` | Get low-stock products |
| GET | `/api/products/categories` | Get distinct categories |

### Inventory
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/inventory/movement` | Record stock IN/OUT |
| GET | `/api/inventory/movements` | List all movements |
| GET | `/api/inventory/movements/:productId` | Product movement history |

### Sales Challans
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/challans?page=1&limit=10&status=` | List challans |
| GET | `/api/challans/:id` | Get challan detail |
| POST | `/api/challans` | Create challan |
| PUT | `/api/challans/:id` | Update draft challan |
| PATCH | `/api/challans/:id/confirm` | Confirm challan (deducts stock) |
| PATCH | `/api/challans/:id/cancel` | Cancel challan |

## Deployment Guide

### Free Hosting Options

**Database**: Neon (https://neon.tech) — Free PostgreSQL  
**Backend**: Render (https://render.com) — Free web service  
**Frontend**: Vercel (https://vercel.com) — Free static site  

### Deploy Backend to Render
1. Push code to GitHub
2. Create new Web Service on Render
3. Set root directory to `backend`
4. Build command: `npm install && npx prisma generate && npm run build`
5. Start command: `node dist/index.js`
6. Add environment variables from `.env.example`

### Deploy Frontend to Vercel
1. Import GitHub repo to Vercel
2. Set root directory to `frontend`
3. Set `VITE_API_URL` environment variable to your Render backend URL
4. Deploy

## Assumptions & Design Decisions

1. **Cancelled challans do NOT restore stock** — In real distribution, goods may already be shipped when a challan is cancelled.
2. **Product stock edits via stock movements only** — Direct stock editing on the product form is disabled to maintain audit trail integrity.
3. **Product snapshots in challans** — Challan items store product name, SKU, and price at the time of creation, ensuring historical accuracy.
4. **Simple JWT auth** — No refresh tokens or session management for simplicity.
5. **No GST/tax calculation** — The total amount is simply sum of line totals (price × quantity).

## Known Limitations

- No export to PDF (could be added with libraries like `pdfkit`)
- No product image upload (could be added with AWS S3/Cloudinary)
- No real-time notifications (could be added with WebSockets)
- No user management UI (users are created via seed script)
- No audit log beyond stock movements
- No multi-warehouse support (single warehouse location per product)

## Bonus Features

| Feature | Status |
|---------|--------|
| **PDF Invoice Export** | ✅ Download challan as PDF via `GET /api/challans/:id/pdf` |
| **Postman Collection** | ✅ `ERP_CRM_API.postman_collection.json` with all endpoints |
| **GitHub Actions CI** | ✅ `.github/workflows/ci.yml` — type-check + build on push |
| **Docker Compose** | ✅ PostgreSQL + Backend + Frontend containers |

### Postman Collection

Import `ERP_CRM_API.postman_collection.json` into Postman. The collection:
- Auto-saves JWT token after login
- Has all 28+ endpoints organized by module
- Includes sample request bodies with realistic data
- Variables: `{{baseUrl}}`, `{{token}}`, `{{customerId}}`, `{{productId}}`, `{{challanId}}`

### PDF Invoice Export

From any challan detail page, click **"📄 Download PDF"** to generate a professional challan invoice with:
- Company header, challan number, date, status
- Customer billing information with GST
- Itemized table with product name, SKU, unit price, quantity, line total
- Grand total with formatted INR currency

## Project Structure

```
erp-crm/
├── .github/
│   └── workflows/
│       └── ci.yml               # GitHub Actions CI pipeline
├── backend/
│   ├── prisma/                  # Schema, migrations, seed
│   ├── src/
│   │   ├── config/              # Environment, DB client
│   │   ├── controllers/         # Request handlers
│   │   ├── middleware/          # Auth, role, validation, errors
│   │   ├── routes/              # Express routers
│   │   ├── schemas/             # Zod validation schemas
│   │   ├── services/            # Business logic + Invoice PDF
│   │   ├── types/               # TypeScript declarations
│   │   ├── utils/               # JWT, password, pagination
│   │   └── index.ts             # Express app entry
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/                 # Axios client + API modules
│   │   ├── components/          # Layout, guards, UI components
│   │   ├── context/             # Auth, Toast providers
│   │   ├── pages/               # All page components
│   │   ├── App.tsx              # Router + providers
│   │   ├── index.css            # Design system (900+ lines)
│   │   └── main.tsx             # Entry point
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── ERP_CRM_API.postman_collection.json
├── docker-compose.yml
├── .gitignore
└── README.md
```

