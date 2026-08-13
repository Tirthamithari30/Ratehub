# RateHub — Production-Quality Store Rating Platform

> **"Discover. Rate. Improve."**

RateHub is an enterprise-grade full-stack web application designed for discovering local businesses, sharing verified 1–5 star customer ratings, and empowering store owners with real-time feedback analytics. Built with **React.js**, **Express.js**, **PostgreSQL** (with zero-config SQLite dual-compatibility for instant local demoing), **JWT Authentication**, and **Role-Based Access Control (RBAC)**.

---

## 🌟 Highlights & Key Features

### 1. Role-Based Access Control (RBAC)
- **Single Unified Login**: Automatically detects user permissions upon login and routes them dynamically:
  - 👑 **System Administrator** $\rightarrow$ `/admin` (Global stats, store/user management, multi-column sorting, add stores/users)
  - 🏪 **Store Owner** $\rightarrow$ `/owner/dashboard` (Store analytics, rating distribution chart, searchable raters list)
  - 👤 **Normal User** $\rightarrow$ `/stores` (Store discovery, search by name/address, 1–5 star interactive ratings, review modification)
- **Multi-Tier Protection**: Client-side route guarding combined with server-side authorization middleware (`authorize(['admin'])`, `authorize(['owner'])`).

### 2. Strict Input Validations (Symmetrically Enforced on Frontend & Backend)
- **Name**: Minimum **20 characters**, Maximum **60 characters** with live character counter (`24 / 60 characters`).
- **Address**: Maximum **400 characters** with live character counter.
- **Password**: **8–16 characters**, requiring at least one uppercase letter (`[A-Z]`) and at least one special character (`[!@#$%^&*...]`), featuring a live strength indicator meter and confirm password validation.
- **Email**: Standard RFC 5322 compliant email regex validation.

### 3. Ratings Integrity & Real-Time Aggregations
- **Anti-Spam / Unique Rating Constraint**: Enforced at the database level via `UNIQUE(user_id, store_id)`.
- **Modify Existing Ratings**: Returning reviewers can effortlessly update their previous star rating and comments without creating duplicate records.
- **Interactive 1–5 Star Rating UI**: Real-time hover preview states, rating labels (*"4/5 - Very Good"*), and instant score updates.
- **5★ to 1★ Distribution Chart**: Visual percentage and count breakdown for store owners and shoppers.

### 4. Advanced Data Tables & UX
- **Multi-Column Sorting**: Ascending ($\uparrow$) and Descending ($\downarrow$) sorting across Name, Email, Address, Rating, and Registration Date.
- **Live Search & Role Filtering**: Instant search across names, emails, and addresses, with role-based filtering (Admin, Store Owner, Normal User).
- **Responsive Design System**: Custom Vanilla CSS token-based design system, skeleton loaders, modals, and animated toast notifications.

---

## 🛠️ Technology Stack

| Layer | Technology | Description |
| :--- | :--- | :--- |
| **Frontend** | React 18 + Vite | Modern component architecture, React Router v6, Axios |
| **Styling** | Vanilla CSS Tokens | Custom slate & indigo SaaS design system, CSS custom properties |
| **Icons** | Lucide React | Clean, modern iconography |
| **Backend** | Node.js + Express.js | Modular layered architecture (routes, controllers, services, middleware, validators) |
| **Database** | PostgreSQL / SQLite | Dual-engine adapter with connection pooling, indexes, foreign keys, and unique constraints |
| **Security** | JWT + bcryptjs + Helmet | 10-round salted password hashing, signed JWTs, CORS, rate limiting, SQL parameterization |

---

## 🗄️ Database Schema & Relational Design

```mermaid
erDiagram
    USERS ||--o{ RATINGS : "submits"
    USERS ||--o| STORES : "owns"
    STORES ||--o{ RATINGS : "receives"

    USERS {
        int id PK
        string name "VARCHAR(60)"
        string email "VARCHAR(255) UNIQUE"
        string password_hash "VARCHAR(255)"
        string address "VARCHAR(400)"
        string role "'admin' | 'user' | 'owner'"
        timestamp created_at
        timestamp updated_at
    }

    STORES {
        int id PK
        string name "VARCHAR(60)"
        string email "VARCHAR(255) UNIQUE"
        string address "VARCHAR(400)"
        int owner_id FK "REFERENCES users(id)"
        timestamp created_at
        timestamp updated_at
    }

    RATINGS {
        int id PK
        int user_id FK "REFERENCES users(id)"
        int store_id FK "REFERENCES stores(id)"
        int rating "CHECK (rating >= 1 AND rating <= 5)"
        text comment
        timestamp created_at
        timestamp updated_at
    }
```

---

## 🔑 Pre-Configured Demo Accounts

The database comes pre-populated with realistic users, stores, and ratings.

| Role | Email | Password | Details / Assigned Store |
| :--- | :--- | :--- | :--- |
| 👑 **Administrator** | `admin@ratehub.com` | `Admin@12345` | Full System Access |
| 🏪 **Store Owner** | `sarah.apex@ratehub.com` | `Owner@12345` | Apex Gourmet Bistro & Cafe (~4.6★) |
| 🏪 **Store Owner** | `marcus.tech@ratehub.com` | `Owner@12345` | NovaTech Electronics (~4.2★) |
| 🏪 **Store Owner** | `elena.bloom@ratehub.com` | `Owner@12345` | Botanica Organic Wellness (~4.8★) |
| 👤 **Normal User** | `alexander.wright@ratehub.com` | `User@12345` | Verified Reviewer |
| 👤 **Normal User** | `sophia.rodriguez@ratehub.com` | `User@12345` | Verified Reviewer |

*(Note: The login page includes a 1-click demo credential filler for fast evaluator testing.)*

---

## 🚀 Getting Started & Installation

### 1. Prerequisites
- **Node.js** v18.0.0 or higher
- **npm** v9.0.0 or higher
- *(Optional)* **PostgreSQL** if running against a local or cloud Postgres instance (defaults automatically to zero-configuration SQLite for instant local execution).

### 2. Quick Setup (Install All Dependencies & Seed Database)

Clone repository and install dependencies:
```bash
# In project root:
npm run install:all
```

Or install backend and frontend individually:
```bash
cd backend
npm install
cd ../frontend
npm install
```

### 3. Seed Realistic Data
```bash
cd backend
npm run seed
```

### 4. Run Application

Run both Backend and Frontend concurrently:
```bash
# Terminal 1: Backend Server (Port 5000)
cd backend
npm run dev

# Terminal 2: Frontend Client (Port 5173)
cd frontend
npm run dev
```

Visit **`http://localhost:5173`** in your browser.

---

## ⚙️ Environment Variables

### Backend (`backend/.env`)
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

# Database configuration: 'sqlite' or 'postgres'
DB_CLIENT=sqlite
SQLITE_DB_PATH=./src/database/ratehub.sqlite

# PostgreSQL configuration (used if DB_CLIENT=postgres)
DB_HOST=localhost
DB_PORT=5432
DB_NAME=ratehub
DB_USER=postgres
DB_PASSWORD=postgres
# Or full connection string: DATABASE_URL=postgresql://postgres:postgres@localhost:5432/ratehub

JWT_SECRET=ratehub_super_secure_enterprise_jwt_secret_key_2026!#$
JWT_EXPIRES_IN=7d
```

---

## 📡 REST API Reference

### Authentication & Profile
- `POST /api/auth/register` — Register a new normal user (enforces Name 20-60 chars, Password rules, Address 400 chars).
- `POST /api/auth/login` — Single login endpoint for all roles; returns JWT and user payload.
- `GET /api/auth/me` — Get current authenticated user profile.
- `PATCH /api/auth/password` — Update user password with current password verification.
- `POST /api/auth/logout` — Logout user session.

### Store & Ratings APIs
- `GET /api/public/stats` — Real-time dynamic stats for the landing page (stores, users, ratings).
- `GET /api/stores` — Browse stores with search (`name`, `address`), rating filter (`minRating`), sorting (`rating`, `name`, `created_at`), pagination, and user rating status.
- `GET /api/stores/:id` — Detailed store view with 5★ to 1★ distribution breakdown.
- `POST /api/stores/:id/ratings` — Submit or update 1–5 star rating (unique constraint upsert).
- `DELETE /api/stores/:id/ratings` — Remove user's rating.
- `GET /api/stores/:id/ratings` — Retrieve community reviews for a store.

### Administrator APIs (`admin` role required)
- `GET /api/dashboard/admin` — Global system metrics, role counts, top stores, and recent activity.
- `GET /api/users` — Paginated user directory with search, role filtering, and multi-column sorting.
- `POST /api/users` — Admin creates user with specified role (`admin`, `owner`, `user`).
- `GET /api/users/:id` — Detailed user view (including assigned store analytics if owner).
- `GET /api/users/store-owners` — Available store owners for dropdown assignments.
- `POST /api/stores` — Admin creates a new store with optional owner assignment.
- `DELETE /api/stores/:id` — Admin removes a store.

### Store Owner APIs (`owner` role required)
- `GET /api/dashboard/owner` — Store metrics, average rating score, 5★–1★ breakdown, and searchable table of customer raters.

---

## 🧪 Verification & Automated Tests

To execute the automated backend test suite covering RBAC, input validations, unique constraints, and rating calculations:

```bash
cd backend
npm test
```

---

## 📁 Clean Project Directory Structure

```
Stores rating App/
├── backend/
│   ├── src/
│   │   ├── config/             # App configuration & environment parsing
│   │   ├── database/           # Schema DDL, unified client & seed data
│   │   │   ├── db.js           # PostgreSQL & SQLite unified database adapter
│   │   │   ├── schema.sql      # PostgreSQL DDL
│   │   │   └── seed.js         # Realistic seed data script
│   │   ├── middleware/         # Auth, Roles Guard, Centralized Error Handler
│   │   ├── validators/         # Strict 20-60 char name, password & address rules
│   │   ├── services/           # AuthService, UserService, StoreService, RatingService, DashboardService
│   │   ├── controllers/        # Route controllers
│   │   ├── routes/             # REST API routers
│   │   └── test/
│   │       └── runTests.js     # Automated API test suite
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/         # Navbar, Sidebar, Footer, RatingStars, StatCard, DataTable, Modal, FormInput, PasswordStrength
│   │   │   └── modals/         # RateStoreModal, AddStoreModal, AddUserModal, UserDetailsModal
│   │   ├── context/            # AuthContext, ToastContext
│   │   ├── hooks/              # useAuth, useToast
│   │   ├── layouts/            # MainLayout, DashboardLayout
│   │   ├── pages/              # LandingPage, LoginPage, RegisterPage, StoresPage, StoreDetailPage, AdminDashboard, AdminStores, AdminUsers, OwnerDashboard, Profile
│   │   ├── routes/             # AppRoutes, ProtectedRoute
│   │   ├── services/           # Axios API services
│   │   ├── styles/             # Vanilla CSS design system & tokens (index.css)
│   │   └── utils/              # Validators, formatters
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── package.json                # Root orchestration package
└── README.md
```

---

## 🏆 Assessment Requirement Checklist

- [x] React.js frontend with component-based modular architecture
- [x] Node.js + Express.js backend with clean layered design
- [x] PostgreSQL database design with indexes, constraints, and dual-driver SQLite support
- [x] Single unified login system for Admin, Store Owner, and Normal User
- [x] Administrator role with complete dashboard, user management, and store management
- [x] Store Owner role with assigned store analytics, rating distribution, and raters list
- [x] Normal User role with store discovery, search, rating submissions, and modification
- [x] Strict Name validation: 20 to 60 characters with live character counter
- [x] Strict Address validation: max 400 characters with live character counter
- [x] Strict Password validation: 8–16 characters, uppercase & special char rules, strength meter
- [x] Multi-column ascending and descending sorting on data tables
- [x] Real-time average rating calculation & rating distribution (5★ to 1★)
- [x] Password update functionality for all authenticated users
- [x] Responsive SaaS UI/UX on desktop, tablet, and mobile
