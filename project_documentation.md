# Mini ERP + CRM Operations Portal — Documentation

A full-stack ERP/CRM system for wholesale/distribution companies. Manage customers, products, inventory, and sales challans with role-based access control.

---

## 🏗️ Architecture Overview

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
- **Controller → Service → Prisma** layered architecture.
- **JWT-based authentication** with custom role-based authorization middleware.
- **Zod schema validation** on all request bodies.
- **Database transactions** (`prisma.$transaction`) for stock-critical operations.
- **Product snapshots** in challan items for historical data integrity.
- **Global error handler** with structured JSON error responses.

### Frontend Architecture
- **React SPA** with dynamic client-side routing.
- **AuthContext** for session persistence.
- **ToastContext** for real-time user feedback.
- **Axios interceptors** for automatic token injection and session expiration handling.
- **Role-aware UI** layout and elements.

---

## 🛠️ Technology Stack

| Layer | Technology | Description |
|-------|------------|-------------|
| **Backend Runtime** | Node.js + TypeScript | Strict typing and modern async JS runtime |
| **Backend Framework** | Express.js | Robust routing and middleware ecosystem |
| **ORM** | Prisma | Typesafe database client and migrations |
| **Database** | PostgreSQL | Enterprise-grade relational storage |
| **Auth** | JWT + Bcrypt | Secure credentials hashing and stateless sessions |
| **Validation** | Zod | Strong schema enforcement |
| **Frontend** | React + TS (Vite) | High-performance client-side rendering |
| **Styling** | Vanilla CSS | Custom dark-mode design system (glassmorphism) |
| **HTTP Client** | Axios | Request/response lifecycle interception |
| **DevOps** | Docker + Docker Compose | Simplified containerized deployment |

---

## 📋 Core Modules & Flow

### 1. Authentication & Roles
- Session token generation via login.
- Four roles: **Admin**, **Sales**, **Warehouse**, and **Accounts**.

### 2. Customer CRM
- Complete customer profiles with pagination and multi-column search.
- Customer types: Retail, Wholesale, Distributor.
- Notes timeline for interaction histories.

### 3. Product & Inventory
- Product listings with dynamic category discovery.
- Low-stock visual thresholds.
- Movement ledger mapping (IN/OUT) with atomic updates.

### 4. Sales Challans
- Dynamic multi-product challan forms with calculation summaries.
- Draft vs. Confirmed status validation.
- Auto-generated challan numbers (`CHN-YYYY-NNNN`).
- Historic product snapshots (name, SKU, price) preserved in invoice lines.

---

## 🔐 Role-Based Access Control (RBAC)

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

---

## 🚀 Setup & Launch Guide

### Prerequisites
- Node.js >= 18
- PostgreSQL instance (Neon cloud or local)
- npm

### Automatic Setup (Recommended)
From the repository root, run the setup script:
```powershell
# Windows
.\setup.ps1
```

### Manual Setup

1. **Clone & Install Backend**
   ```bash
   cd backend
   npm install
   cp .env.example .env
   # Add your DATABASE_URL in .env
   npx prisma generate
   npx prisma db push
   npx tsx prisma/seed.ts
   npm run dev
   ```

2. **Install & Launch Frontend**
   ```bash
   cd ../frontend
   npm install
   npm run dev
   ```

---

## 📡 API Endpoints

### Auth
- `POST /api/auth/login` - Authenticate & generate JWT
- `GET /api/auth/me` - Retrieve current session context

### Customers
- `GET /api/customers` - Fetch paginated customers (with search & filters)
- `GET /api/customers/:id` - Fetch single customer details
- `POST /api/customers` - Add new customer profile
- `PUT /api/customers/:id` - Edit customer fields
- `POST /api/customers/:id/notes` - Add CRM interaction note
- `GET /api/customers/:id/notes` - Fetch notes timeline for customer

### Products
- `GET /api/products` - Fetch paginated products (with search & category filter)
- `GET /api/products/:id` - Fetch product profile
- `POST /api/products` - Add product to catalog
- `PUT /api/products/:id` - Edit product specifications
- `GET /api/products/low-stock` - List inventory below threshold
- `GET /api/products/categories` - Fetch all unique product categories

### Inventory
- `POST /api/inventory/movement` - Record stock movement (IN/OUT)
- `GET /api/inventory/movements` - View global logs
- `GET /api/inventory/movements/:productId` - View logs for a product

### Challans
- `GET /api/challans` - Fetch challan records
- `GET /api/challans/:id` - Fetch detailed challan view
- `GET /api/challans/:id/pdf` - Export PDF invoice
- `POST /api/challans` - Create draft/confirmed challan
- `PUT /api/challans/:id` - Update draft challan
- `PATCH /api/challans/:id/confirm` - Confirm draft (executes inventory deduction)
- `PATCH /api/challans/:id/cancel` - Cancel challan

---

## ☁️ Deployment Guide

### Recommended Free Services
* **Database**: [Neon](https://neon.tech)
* **Backend**: [Render](https://render.com)
* **Frontend**: [Vercel](https://vercel.com)

### Backend (Render)
1. Link your GitHub repository.
2. Select `backend` as the root directory.
3. Use Build Command: `npm install && npx prisma generate && npm run build`.
4. Use Start Command: `node dist/index.js`.
5. Insert Environment Variables from `backend/.env.example`.

### Frontend (Vercel)
1. Link your GitHub repository.
2. Select `frontend` as the root directory.
3. Configure `VITE_API_URL` environment variable pointing to the Render domain.
4. Deploy.

---

## 🎁 Completed Bonus Features

* **PDF Invoice Generation**: Generates invoice PDFs with standard layouts, client metadata, line items, and Grand Totals via `pdfkit`.
* **Postman Collection**: Fully configured `ERP_CRM_API.postman_collection.json` with token auto-extraction tests.
* **GitHub Actions CI/CD**: Automatic build verification on branch pushes.
* **Docker Compose**: Containerized execution files.
