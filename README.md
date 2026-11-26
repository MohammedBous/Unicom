# LocalMarket

A professional, secure, multi-vendor marketplace connecting independent local shops with customers and verified business buyers.

## Project Purpose

LocalMarket enables:

- **B2C**: Customers discover products available in nearby independent shops and see retail prices.
- **B2B**: Verified shop owners can access professional pricing when purchasing from other shops on the platform.

## Technology Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript (strict mode) |
| UI | React 19, Tailwind CSS, shadcn/ui |
| Database | PostgreSQL (≥ 15) |
| ORM | Prisma ORM (v6) |
| Validation | Zod |
| Authentication | Auth.js (NextAuth v5) — planned |
| Unit testing | Vitest + React Testing Library |
| E2E testing | Playwright |
| Linting | ESLint (Next.js flat config) |
| Formatting | Prettier + prettier-plugin-tailwindcss |

## Prerequisites

- Node.js ≥ 20 (tested on v24)
- npm ≥ 10
- PostgreSQL ≥ 15 running locally or accessible remotely

## Installation

```bash
# 1. Clone the repository
git clone <repository-url>
cd United_Ecom_App

# 2. Install dependencies
npm install

# 3. Configure environment
cp .env.example .env.local
# Edit .env.local and fill in real values (see Environment Configuration below)

# 4. Generate Prisma client
npm run db:generate
```

## Environment Configuration

Copy `.env.example` to `.env.local` and supply the following:

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | ✅ | PostgreSQL connection string (`postgresql://USER:PASSWORD@HOST:PORT/DATABASE?schema=public`) |
| `AUTH_SECRET` | ✅ | Random secret ≥ 32 chars — generate with `openssl rand -base64 32` |
| `NEXT_PUBLIC_APP_URL` | ✅ | Full URL of the application (e.g. `http://localhost:3000`) |
| `NEXT_PUBLIC_APP_NAME` | optional | Brand name displayed in the UI |

> **Security**: Never commit `.env.local` or any file containing real credentials. The `.gitignore` excludes all `.env*` files except `.env.example`.

## Database Setup & Workflow

### 1. Database Architecture
The platform's relational data model is designed around 8 core entities:
- **`User` & `UserRole`**: Multi-role user accounts (`CUSTOMER`, `SHOP_OWNER`, `ADMIN`).
- **`Address`**: Reusable geographical and postal coordinates for customers, orders, and shop storefronts.
- **`Shop`**: Multi-shop merchant establishments with explicit verification workflows (`PENDING`, `VERIFIED`, `REJECTED`, `SUSPENDED`).
- **`Product` & `Category`**: Shop-scoped product catalogs with nested taxonomy trees and arbitrary-precision financial decimals (`DECIMAL(10,2)`).
- **`Order` & `OrderItem`**: Single-vendor binding order records preserving immutable point-in-time price and name snapshots.

Detailed documentation:
- Architecture & Design: [`docs/DATABASE_DESIGN.md`](file:///docs/DATABASE_DESIGN.md)
- Entity-Relationship Diagram: [`docs/ENTITY_RELATIONSHIPS.md`](file:///docs/ENTITY_RELATIONSHIPS.md)

### 2. Prisma Commands

```bash
# Validate schema syntax and model integrity
npx prisma validate

# Generate Prisma client (after schema modifications)
npm run db:generate

# Apply migrations to development database
npm run db:migrate

# Apply migrations in production or CI/CD
npm run db:migrate:deploy

# Inspect database contents with Prisma Studio GUI
npm run db:studio
```

> **Production Safety**: Never run `prisma migrate dev` or `prisma db push` against a production database. Always use `prisma migrate deploy` to execute reviewed SQL migrations.

## Local Development

```bash
# Start the development server (Turbopack)
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Testing

```bash
# Unit & database domain tests (single run)
npm test

# Unit tests in watch mode
npm run test:watch

# Unit tests with test coverage
npm run test:coverage

# End-to-end tests (requires a running dev server or will auto-start one)
npm run test:e2e

# E2E tests with browser UI
npm run test:e2e:ui
```

## Linting and Formatting

```bash
# Lint check
npm run lint

# Lint with auto-fix
npm run lint:fix

# Check formatting
npm run format:check

# Format all files
npm run format

# TypeScript strict type check
npm run type-check
```

## Production Build

```bash
# Production build
npm run build

# Start production server (after build)
npm start
```

## Implementation Status

**Increment 1 — Foundation** ✅
- Next.js 15 App Router scaffolding with TypeScript strict mode.
- Tailwind CSS design system and responsive application shell.
- Unit and E2E test harness.

**Increment 2 — Database Design and Initial Schema** ✅
- Relational schema modeling User, UserRole, Address, Shop, Product, Category, ProductCategory, Order, and OrderItem.
- Multi-role support (`Role.CUSTOMER`, `Role.SHOP_OWNER`, `Role.ADMIN`).
- Multi-shop merchant ownership.
- Explicit shop verification lifecycle (`PENDING`, `VERIFIED`, `REJECTED`, `SUSPENDED`).
- Exact Decimal types for monetary amounts (`DECIMAL(10,2)` and `DECIMAL(12,2)`).
- Immutable order snapshots preserving product name, SKU, price, and price type (`RETAIL` vs `PROFESSIONAL`).
- Initial migration generated at `prisma/migrations/20261102000000_init_marketplace_schema/migration.sql`.
- Storage-level CHECK constraints for non-negative prices and positive quantities.
- Prisma Client generated and TypeScript type definitions exported.
- Comprehensive database documentation in `docs/DATABASE_DESIGN.md` and `docs/ENTITY_RELATIONSHIPS.md`.

**Increment 3 — User Authentication** ✅
- Auth.js (NextAuth v5) integration with Credentials provider and JWT session management.
- Argon2id password hashing (`@node-rs/argon2`) with OWASP-recommended memory and iteration parameters.
- Server-side Zod validation with strict password policy enforcement.
- Duplicate email prevention and generic error responses to prevent account enumeration.
- Client-submitted role protection (hardcoded `Role.CUSTOMER` role assignment).
- Sliding-window rate limiting on login (5 attempts / 15m) and registration endpoints.
- Cookie security configuration (`HttpOnly`, `SameSite=Lax`, `Secure` in production).
- Open redirect protection (`sanitizeCallbackUrl`).
- Responsive, accessible Registration (`/register`) and Login (`/sign-in`) forms.
- Route protection middleware (`middleware.ts`) and protected test area (`/protected-test`).
- Dynamic header session navigation with Sign Out functionality.
- 50 passing unit and domain tests covering password hashing, validation, rate limiting, and server actions.

**Intentionally Postponed to Future Increments**:
- Shop registration and admin verification UI (Increment 4).
- Product catalog and inventory management (Increment 5).
- Geographical discovery and map filtering (Increment 6).
- Order placement, cart splitting, and checkout APIs (Increment 7).
- Payment gateways and delivery integration.
