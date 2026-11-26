# Architecture

## Overview

LocalMarket is a Next.js 15 App Router application. The architecture follows a layered, server-first approach: data access and business logic live exclusively on the server, while the client receives only the data it needs to render.

## Directory Structure

```
United_Ecom_App/
├── app/                        # Next.js App Router — pages and layouts
│   ├── layout.tsx              # Root layout (fonts, global styles, metadata)
│   ├── page.tsx                # Landing page (/)
│   ├── globals.css             # Global CSS and Tailwind directives
│   └── (future)
│       ├── (auth)/             # Sign-in, sign-up, password reset
│       ├── products/           # Product browse and detail pages
│       ├── shops/              # Shop directory and detail pages
│       ├── dashboard/          # Authenticated shop-owner dashboard
│       └── admin/              # Admin dashboard (restricted)
│
├── components/                 # Reusable React components
│   ├── layout/                 # Header, Footer, Sidebar
│   ├── sections/               # Full-page sections (Hero, Features, …)
│   ├── ui/                     # Primitive UI components (shadcn/ui lives here)
│   └── (future)
│       ├── product/            # ProductCard, ProductGrid, …
│       └── shop/               # ShopCard, ShopMap, …
│
├── lib/                        # Server-side and shared utilities
│   ├── db.ts                   # Prisma client singleton (server-only)
│   ├── env.ts                  # Validated environment variables (server-only)
│   ├── errors.ts               # Typed application errors
│   └── utils.ts                # Pure utility functions (safe to use anywhere)
│
├── modules/                    # Feature modules (server-side business logic)
│   ├── auth/                   # Authentication (NextAuth config, middleware)
│   ├── shops/                  # Shop queries, actions, schemas
│   ├── products/               # Product queries, actions, schemas
│   └── orders/                 # Order queries, actions, schemas
│
├── types/                      # Shared TypeScript type definitions
│   └── index.ts                # Application-wide types and interfaces
│
├── prisma/                     # Database schema and migrations
│   └── schema.prisma
│
├── tests/                      # All tests
│   ├── setup.ts                # Vitest global setup
│   ├── unit/                   # Unit and integration tests
│   └── e2e/                    # Playwright end-to-end tests
│
├── docs/                       # Project documentation
│   ├── ARCHITECTURE.md         # This file
│   ├── SECURITY.md
│   └── PRODUCT_ROADMAP.md
│
├── public/                     # Static assets
├── .env.example                # Placeholder environment variables
├── next.config.ts
├── tailwind.config.js
├── tsconfig.json
├── vitest.config.ts
└── playwright.config.ts
```

## Separation of Concerns

| Layer | Location | Responsibility |
|---|---|---|
| Presentation | `app/`, `components/` | Render UI, collect user input |
| Validation | `modules/*/schemas.ts` | Validate and normalise untrusted input at boundaries |
| Business logic | `modules/*/actions.ts` | Enforce rules, orchestrate operations |
| Data access | `modules/*/queries.ts`, `lib/db.ts` | Execute parameterised database queries via Prisma |
| Configuration | `lib/env.ts` | Parse and validate environment variables at startup |
| Shared utilities | `lib/utils.ts`, `lib/errors.ts` | Pure functions and typed errors |

## Server vs Client

- **Server Components** (default in App Router): Layout, pages, data-fetching components. These never reach the browser as JavaScript.
- **Client Components** (`"use client"`): Interactive components that require browser APIs or React state. Currently only `Header` (for mobile menu state).
- **Server Actions**: Will be used for form submissions and mutations. They run server-side regardless of where the form is rendered.
- **`lib/db.ts` and `lib/env.ts`** are server-only. They must never be imported from Client Components or files that reach the browser.

## Data-Access Strategy

1. All database access goes through the Prisma ORM (`lib/db.ts`).
2. Queries are written with Prisma's type-safe query API — parameterised by construction.
3. Raw SQL is forbidden unless Prisma cannot express the query, and only then with `$queryRaw` and tagged template literals (which are parameterised).
4. Data-access functions live in `modules/*/queries.ts` and are never called directly from Client Components.

## Authentication and Authorization

The authentication system is built on **Auth.js (NextAuth v5)** with custom Argon2id credentials verification and JWT session management.

### Architecture Components:
- **`auth.config.ts`**: Edge-compatible base configuration exporting route protection rules and session callbacks suitable for Next.js middleware.
- **`auth.ts`**: Full Node.js runtime configuration extending `authConfig` with the `Credentials` provider, Prisma database integration, and Argon2id verification.
- **`middleware.ts`**: Protects secure routes (`/protected-test/:path*`, `/profile/:path*`) at the edge, redirecting unauthenticated requests to `/sign-in` with open-redirect safe `callbackUrl` query parameters.
- **`modules/auth/`**: Authentication business logic, Zod schemas, rate limiters, password hashing (`@node-rs/argon2`), and server-side session utilities.
- **`modules/shops/`**: Storefront discovery, registration workflows, address management, and admin review/verification actions.
- **`modules/products/`**: Catalog item creation, stock management, categories, and dual-pricing server-side gating (`retailPrice` vs `professionalPrice`).
- **`modules/orders/`**: Multi-vendor cart partitioning, server-side price evaluation, immutable historical snapshot capture, and order lifecycle management.

## Dual Pricing System Architecture (B2C & B2B)

LocalMarket features an integrated dual-pricing architecture allowing independent merchants to offer both standard retail prices and wholesale prices for resale to other verified merchants.

1. **Gating Logic:** Evaluated server-side via `canViewProfessionalPricing(user)` in `modules/marketplace/permissions.ts`.
2. **Access Control:** Only authenticated sessions holding `Role.SHOP_OWNER` or `Role.ADMIN` are authorized to receive wholesale pricing.
3. **Data Protection:** `professionalPrice` is stripped (`null`) server-side in all product query functions before being returned to clients or serialized into page components.
4. **Order Integrity:** Order checkout calculates unit prices server-side using trusted catalog values, applying professional pricing only if the buyer's session is verified.

## Multi-Vendor Order Partitioning

Orders follow a single-vendor relational model (`Order -> Shop`). When a customer submits an order request containing products from multiple distinct shops:
1. Items are grouped by `shopId` on the server in `createOrderRequestAction`.
2. A separate `Order` record is generated for each merchant with a unique order number (`ORD-YYYYMMDD-XXXX`).
3. Each shop owner reviews and manages their own incoming orders independently via their Vendor Dashboard (`/dashboard`).
4. Order totals and item snapshots (`productName`, `unitPrice`, `quantity`, `priceType`, `subtotal`) are frozen immutably at the time of purchase.

  - `password.ts`: Argon2id password hashing and verification (`@node-rs/argon2`).
  - `schemas.ts`: Strict Zod validation schemas for registration and login.
  - `rate-limit.ts`: In-memory sliding-window rate limiter protecting auth endpoints from brute force attacks.
  - `actions.ts`: Server Actions (`registerUser`, `logoutAction`) enforcing server-side validation and atomic database writes.
  - `session.ts`: Server-side session verification helpers (`getCurrentUser`, `requireUser`, `requireRole`).
  - `utils.ts`: Navigation security helpers (`sanitizeCallbackUrl`).

### Authorization Boundaries:
- Sessions are strictly validated on the server on every protected Server Action and Route Handler.
- Roles (`Role.CUSTOMER`, `Role.SHOP_OWNER`, `Role.ADMIN`) are attached to the server session token and verified server-side.
- Client registration is hardcoded to `Role.CUSTOMER`.
- Professional pricing access (Increment 4+) will require verified server-side `SHOP_OWNER` role and `ShopStatus.VERIFIED`. Client-side display rules are presentation-only.

## Database and Migration Strategy

- Schema changes are made in `prisma/schema.prisma`.
- Migrations are generated with `prisma migrate dev` (development only).
- Production deployments apply migrations with `prisma migrate deploy` as part of the CI/CD pipeline, before the application starts.
- The Prisma client is regenerated with `prisma generate` whenever the schema changes.
- Sensitive data (passwords) is never stored directly — Auth.js handles credential hashing.

