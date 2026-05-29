# DAB Enterprise Ltd — Business Web Solution (BWS)

> Full-stack sales management system with complete RBAC
> React.js + Node.js + Express + MongoDB + Tailwind CSS
> Kigali, Rwanda

---

## 🚀 Quick Start

### Prerequisites
- Node.js v18+ installed
- MongoDB running locally on port 27017

---

## 1. Start MongoDB
```
mongod
```

---

## 2. Backend Setup

```bash
cd backend-project
npm install
npm run dev
```

Backend runs on: **http://localhost:5000**

### Seed the database (required for demo accounts)
```bash
npm run seed
```

---

## 3. Frontend Setup

```bash
cd frontend-project
npm install
npm run dev
```

Frontend runs on: **http://localhost:5173**

---

## 🔐 Login Credentials (after seeding)

| Role          | Username     | Password   | Redirects to |
|---------------|--------------|------------|--------------|
| Admin         | admin        | Admin@123  | /dashboard   |
| Store Manager | storemanager | Store@123  | /products    |
| Sales Manager | salesmanager | Sales@123  | /sales       |

---

## 👥 Role-Based Access Control (RBAC)

### Admin
- Full access to ALL pages and features
- User Management (create, update, delete, reset passwords)
- Dashboard: full analytics, charts, revenue, low stock
- Products: full CRUD
- Sales: full CRUD
- Stock: full CRUD
- Reports: all reports + export

### Store Manager
- Dashboard: inventory summary, low stock alerts
- Products: full CRUD (add, edit, delete)
- Stock Status: update stock quantities
- Reports: view stock reports
- ❌ Cannot access: Sales, User Management

### Sales Manager
- Dashboard: today's sales, revenue summary
- Sales: create and view sales transactions
- Reports: view sales reports
- ❌ Cannot access: Products (write), Stock, User Management

---

## 🗺️ Route Access Matrix

| Route        | Admin | Store Manager | Sales Manager |
|--------------|-------|---------------|---------------|
| /dashboard   | ✓     | ✓             | ✓             |
| /products    | ✓     | ✓             | ✗             |
| /sales       | ✓     | ✗             | ✓             |
| /stock       | ✓     | ✓             | ✗             |
| /reports     | ✓     | ✓             | ✓             |
| /users       | ✓     | ✗             | ✗             |
| /profile     | ✓     | ✓             | ✓             |

---

## 🔒 API Security (RBAC)

| Method | Endpoint              | Allowed Roles                    |
|--------|-----------------------|----------------------------------|
| POST   | /api/auth/register    | Public                           |
| POST   | /api/auth/login       | Public                           |
| GET    | /api/products         | All roles                        |
| POST   | /api/products         | admin, store_manager             |
| PUT    | /api/products/:id     | admin, store_manager             |
| DELETE | /api/products/:id     | admin, store_manager             |
| GET    | /api/sales            | All roles                        |
| POST   | /api/sales            | admin, sales_manager             |
| PUT    | /api/sales/:id        | admin, sales_manager             |
| DELETE | /api/sales/:id        | admin only                       |
| GET    | /api/stock            | All roles                        |
| PUT    | /api/stock/:id        | admin, store_manager             |
| DELETE | /api/stock/:id        | admin only                       |
| GET    | /api/reports/*        | All roles                        |
| GET    | /api/users            | admin only                       |
| POST   | /api/users            | admin only                       |
| PUT    | /api/users/:id        | admin only                       |
| DELETE | /api/users/:id        | admin only                       |
| PUT    | /api/users/:id/reset  | admin only                       |

---

## 📁 Project Structure

```
backend-project/src/
  config/         → MongoDB connection
  controllers/    → auth, products, sales, stock, reports, users
  middleware/     → authMiddleware, roleMiddleware, errorMiddleware, validationMiddleware
  models/         → User, Product, Sales, StockStatus
  routes/         → auth, users, products, sales, stock, reports
  seed/           → seedData.js

frontend-project/src/
  components/     → Sidebar (role-filtered), Navbar, ProtectedRoute, Charts, Loader
  context/        → AuthContext (isAdmin, isStoreManager, isSalesManager, hasRole)
  hooks/          → useAuth
  layouts/        → MainLayout
  pages/          → Login, Register, Dashboard (role-aware), Products, Sales,
                     StockStatus, Reports, UserManagement, Profile,
                     Unauthorized, NotFound
  services/       → api, auth, product, sales, stock, report, user
  utils/          → calculations, exportPDF, exportCSV
  styles/         → global.css
```

---

## 🔑 Password Requirements

- Minimum 8 characters
- At least one uppercase letter
- At least one number
- At least one special character (@, #, !, etc.)
- Encrypted with bcrypt (12 salt rounds)

---

## ✅ Features Checklist

- [x] Session-based authentication (express-session + connect-mongo)
- [x] bcrypt password hashing (12 rounds)
- [x] Role-based access control (admin / store_manager / sales_manager)
- [x] Role-based login redirect
- [x] Role-filtered sidebar navigation
- [x] Protected frontend routes with role checking
- [x] Protected backend APIs with role middleware
- [x] Register page with password strength meter
- [x] User Management page (admin only)
- [x] Password reset (admin only)
- [x] Role-aware Dashboard (different content per role)
- [x] Full CRUD on Products (admin + store_manager)
- [x] Full CRUD on Sales (admin + sales_manager)
- [x] Stock auto-update on sale
- [x] Low stock alerts
- [x] Daily Sales Report (PDF + CSV export)
- [x] Daily Stock Status Report (PDF + CSV export)
- [x] Recharts analytics on dashboard
- [x] Responsive design (mobile + desktop)
- [x] Toast notifications
- [x] Pagination + search + filters
- [x] Unauthorized page with role-aware redirect
