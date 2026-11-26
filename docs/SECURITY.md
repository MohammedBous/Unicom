# Security

This document describes the security principles, controls, and requirements for the LocalMarket platform.

## Security Principles

1. **Defence in depth**: Multiple layers of control so that a failure in one layer does not compromise the system.
2. **Server-side authority**: Authorization and validation are enforced on the server. Client-side checks are for UX only.
3. **Least privilege**: Each component accesses only the data and operations it needs.
4. **Fail securely**: On error, deny access by default.
5. **No security by obscurity**: Hiding UI elements is not a security control.

## Secret Management

| Rule | Implementation |
|---|---|
| Secrets are never committed to source control | `.gitignore` excludes all `.env*` files except `.env.example` |
| `.env.example` contains only placeholders | Enforced by convention and code review |
| Secrets are loaded from environment variables | `lib/env.ts` validates at startup |
| Database URL is server-only | `lib/db.ts` is never imported client-side |
| `NEXT_PUBLIC_` prefix exposes values to the browser | Only non-sensitive config uses this prefix |
| Auth secret is validated at startup | `lib/env.ts` enforces minimum length |

### Production Secret Rotation

- Rotate `AUTH_SECRET` when suspected of compromise; all active sessions will be invalidated.
- Rotate `DATABASE_URL` credentials in the database first, then update the deployment environment, then restart the application.
- Never log secrets or include them in error messages.

## Server-Side Authorization Requirements

Every protected operation **must** verify on the server:

1. **Is the user authenticated?** Check the session before processing any request.
2. **Is the user authorised?** Check `role`, `shop.status`, or other business rules.
3. **Does the resource belong to the user?** Prevent horizontal privilege escalation (e.g. a shop owner editing another owner's products).

Authorization must be enforced in:
- Middleware (`modules/auth/middleware.ts`)
- Every Server Action that mutates data
- Every API route handler

### Professional Pricing & Checkout Integrity

- Professional prices are only returned to authenticated users with `role === "SHOP_OWNER"` or `role === "ADMIN"`.
- The check is performed server-side in `getProducts`, `getProductBySlug`, and `getShopProducts` before the price is included in the response.
- The client never receives a professional price that the user is not entitled to see.
- **Cart & Checkout Price Integrity**: In `createOrderRequestAction`, client-submitted unit prices or order totals are strictly ignored. All prices and subtotals are recalculated server-side using authoritative database values.
- **Immutable Historical Snapshots**: Item names, quantities, unit prices, subtotal, and price type (`RETAIL` vs `PROFESSIONAL`) are frozen into `OrderItem` records at the time of purchase to ensure future product updates or deletions do not corrupt historical financial records.
- **Role Assignment Security**: User registration hardcodes `Role.CUSTOMER`. Client-side payloads attempting to inject administrative or shop owner roles are rejected by `.strict()` schema validation and server hardcoding. The `SHOP_OWNER` role is granted exclusively by platform administrators via `reviewShopAction`.

## Input Validation

- All user input is validated with Zod schemas at the application boundary (Server Actions, API routes).
- Validation happens **before** any database access.
- Validated data is typed by Zod's inferred types — this prevents unvalidated data from reaching the data layer.
- File uploads (future) must validate MIME type, size, and filename server-side.

## Database Security

- All database access uses Prisma's type-safe API (parameterised queries by construction).
- Raw SQL is avoided; if needed, `$queryRaw` with tagged template literals is used (parameterised).
- The database user used by the application should have only the minimum permissions needed (SELECT, INSERT, UPDATE, DELETE on application tables — no DROP, CREATE, or admin access).
- Database migrations are reviewed before being applied.
- `prisma migrate deploy` (not `migrate dev` or `db push`) is used in production.
- Database credentials are never stored in application code.

## Authentication Security

- **Auth.js (NextAuth v5)**: Chosen as the maintained, standard authentication solution for Next.js App Router.
- **Argon2id Password Hashing (`@node-rs/argon2`)**:
  - Algorithm: Argon2id (RFC 9106, hybrid of Argon2d and Argon2i for optimal resistance against GPU cracking and side-channel timing attacks).
  - Parameters: 19 MiB memory (`memoryCost: 19456`), 2 iterations (`timeCost: 2`), 1 thread (`parallelism: 1`).
  - Passwords and generated hashes are never logged. Plaintext passwords are never stored.
- **Role Assignment Security**:
  - The registration schema strictly forbids and rejects client-submitted roles.
  - New user accounts are hardcoded on the server to `Role.CUSTOMER`.
  - Upgrading to `Role.SHOP_OWNER` or `Role.ADMIN` is impossible through registration forms.
- **Rate Limiting**:
  - Sliding-window rate limiter protects sensitive auth endpoints (`modules/auth/rate-limit.ts`).
  - Login: maximum 5 failed attempts per 15 minutes per email/IP.
  - Registration: maximum 5 attempts per 15 minutes per IP.
  - Successful logins immediately reset the failed attempt counter.
- **Account Enumeration Defense**:
  - Login failures return a generic error: `"Invalid email or password"`.
  - Non-existent accounts and invalid passwords execute constant-time comparisons where possible and return identical error responses.
- **Session & Cookie Security**:
  - JWT session strategy with 30-day expiration.
  - Session cookies configured with `HttpOnly: true` (prevents XSS access), `SameSite: "lax"` (mitigates CSRF), `Path: "/"`, and `Secure: true` in production environments.
  - Tokens contain only safe identifiers (`id`, `roles`, `status`), never password hashes or sensitive internal secrets.
- **Open Redirect Prevention**:
  - Redirect URLs (`callbackUrl`) are sanitized using `sanitizeCallbackUrl` to allow only internal relative paths (`/` through `/path`), blocking protocol-relative (`//evil.com`) and external schemes.

## Common Web Vulnerabilities

| Threat | Mitigation |
|---|---|
| XSS | React escapes output by default; `dangerouslySetInnerHTML` is prohibited; session cookies are `HttpOnly` |
| CSRF | Next.js Server Actions enforce same-origin verification; NextAuth anti-CSRF token verification on auth routes |
| SQL injection | Prisma parameterized queries by construction; no raw string interpolation |
| Open Redirect | Strict relative URL sanitization (`sanitizeCallbackUrl`) on login and callback queries |
| Brute Force / Credential Stuffing | Sliding-window rate limiting on login and registration endpoints |
| Privilege Escalation | Hardcoded `Role.CUSTOMER` role assignment; server-side role validation via `requireRole()` |
| Sensitive Data Exposure | Zero passwords or hashes exposed in tokens or client payloads; HTTPS enforced in production |

## Logging and Error Handling

- **Never log** passwords, tokens, API keys, `AUTH_SECRET`, `DATABASE_URL`, or PII beyond what is necessary.
- Server errors are logged server-side with structured messages.
- Client-facing error responses include a code and a safe message — never internal details or stack traces.
- In production, `console.log` is removed by the Next.js compiler; `console.error` and `console.warn` are retained.

## Security Checks Required Before Production Deployment

- [x] Password hashing with modern Argon2id (OWASP recommended parameters)
- [x] Client-submitted roles blocked at registration boundary
- [x] Sliding-window rate limiting on auth endpoints
- [x] Generic error messages preventing user enumeration
- [x] Cookie security configuration (HttpOnly, SameSite=Lax, Secure in production)
- [x] Open redirect protection via callback URL sanitization
- [ ] HTTPS enforced (redirect HTTP → HTTPS on edge/reverse-proxy)
- [ ] Security headers configured (`Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`)
- [ ] Email verification flow implemented
- [ ] Shop verification process implemented and enforced server-side
- [ ] `prisma migrate deploy` tested on a staging environment before production
- [ ] Database user has minimum required permissions
- [ ] OWASP Top 10 review completed

