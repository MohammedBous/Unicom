# Product Roadmap

## Guiding Principles

- Each increment delivers a working, tested, deployable application.
- No increment introduces speculative features beyond its scope.
- Security controls are enforced from the first increment; they are not deferred.
- Performance and accessibility are considered at each increment, not bolted on later.

---

## Increment 1 — Technical Foundation ✅

**Goal**: Establish a solid, secure, maintainable base for the entire application.

**Delivered**:
- Next.js 15 App Router project with TypeScript strict mode
- Tailwind CSS design system and responsive application shell
- Landing page (hero, features, how-it-works)
- Shared library: `db`, `env`, `errors`, `utils`
- Feature module architecture: `auth`, `shops`, `products`, `orders`
- Unit tests and E2E test scaffolding with Playwright
- Full initial documentation

---

## Increment 2 — Database Design and Initial Schema ✅

**Goal**: Relational database architecture with PostgreSQL and Prisma ORM.

**Delivered**:
- Comprehensive relational schema for User, UserRole, Address, Shop, Product, Category, ProductCategory, Order, OrderItem
- Multi-role support (`Role.CUSTOMER`, `Role.SHOP_OWNER`, `Role.ADMIN`)
- Multi-shop ownership per user
- Explicit shop verification lifecycle (`PENDING`, `VERIFIED`, `REJECTED`, `SUSPENDED`)
- Exact Decimal financial types (`DECIMAL(10,2)` and `DECIMAL(12,2)`)
- Point-in-time order history snapshots preserving product name, SKU, price, and price tier
- Database-level CHECK constraints for non-negative prices and positive quantities
- Initial SQL migration and full database documentation (ER diagram)

---

## Increment 3 — User Authentication ✅

**Goal**: Allow customers and merchants to register, securely sign in, and manage sessions.

**Delivered**:
- Auth.js (NextAuth v5) integration with Credentials provider and JWT session management
- Modern Argon2id password hashing (`@node-rs/argon2`) adhering to OWASP parameter recommendations
- Strict server-side Zod input validation schemas for registration and login
- Secure registration workflow hardcoding `Role.CUSTOMER` and preventing privilege escalation
- Brute-force protection via sliding-window rate limiting on auth endpoints
- Account enumeration defense with generic authentication error responses
- Secure session cookie configuration (`HttpOnly`, `SameSite=Lax`, `Secure` in production)
- Open redirect prevention via callback URL sanitization
- Accessible, responsive UI for Registration (`/register`) and Login (`/sign-in`)
- Protected route middleware (`middleware.ts`) and test route (`/protected-test`)
- Updated header navigation with dynamic authenticated session states and sign-out action
- 50 passing unit and domain tests covering hashing, validation, rate limiting, and actions

---

## Increment 4 — Shop Registration and Verification

**Goal**: Allow shop owners to register their shop and await admin verification.

**Scope**:
- Shop registration form (name, description, address, location)
- Shop status workflow: `PENDING_VERIFICATION` → `ACTIVE` | `SUSPENDED`
- Admin verification UI (minimal dashboard for status changes)
- Shop detail page (public-facing)
- Shop directory page with location filter placeholder
- Server-side enforcement: only `ACTIVE` shops are publicly visible

**Depends on**: Increment 2

---

## Increment 4 — Product Catalog

**Goal**: Allow shop owners to manage their product listings; allow customers to browse products.

**Scope**:
- Product model: name, description, SKU, retail price, professional price (optional), stock, category, images
- Product CRUD for shop owners (server-side authorization enforced)
- Product listing page (paginated, filterable)
- Product detail page
- Category system
- Image upload (managed storage service)
- Search (full-text, PostgreSQL `tsvector`)
- Professional price display: returned only to verified shop owners

**Depends on**: Increment 3

**Security note**: Professional prices are filtered server-side before the response is sent. The client never receives a price it is not entitled to see.

---

## Increment 5 — Geographical Discovery

**Goal**: Allow customers to find products in shops near them.

**Scope**:
- Geolocation coordinates stored per shop (PostGIS or manual lat/lng)
- Distance-based shop and product filtering
- Map view (Leaflet.js or Google Maps embed)
- "Near me" search

**Depends on**: Increment 4

---

## Increment 6 — Orders and Checkout

**Goal**: Allow customers to place orders (initially contact-based or simple online ordering).

**Scope**:
- Order model: items, quantities, prices at time of order, status
- Order placement flow
- B2C pricing for regular customers
- B2B pricing for verified shop owners (professional price, enforced server-side)
- Order confirmation emails
- Order history for buyers and sellers
- Shop owner order management dashboard

**Depends on**: Increment 4

---

## Increment 7 — Admin Dashboard

**Goal**: Give platform administrators full visibility and control.

**Scope**:
- User management (view, suspend, change role)
- Shop management (verify, suspend, view)
- Product moderation
- Order overview
- Platform statistics
- Admin-only route group with strict server-side authorization

**Depends on**: Increment 6

---

## Intentionally Not Implemented

The following are out of scope for all current increments and will be evaluated separately:

- Payment processing (Stripe or equivalent)
- Mobile applications
- Real-time notifications (WebSockets / SSE)
- Multi-language / internationalisation
- Advanced analytics
- Subscription or commission billing for shop owners
- AI-powered product recommendations
- Third-party logistics integration

