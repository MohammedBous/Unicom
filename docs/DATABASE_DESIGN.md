# Database Design & Architecture

## 1. Overview & Business Model Alignment

LocalMarket is a multi-vendor commerce platform designed for independent local shops operating within shared geographical regions and business sectors. The platform supports two concurrent business models:

1. **B2C (Business-to-Consumer):** Verified local shops sell products to neighborhood retail consumers at standard retail prices.
2. **B2B (Business-to-Business):** Verified shop owners purchase inventory or products from fellow peer shops at discounted professional wholesale pricing.

The database is built on **PostgreSQL** managed through **Prisma ORM**, prioritizing referential integrity, financial precision, non-colliding catalog namespaces, and immutable audit trails for order history.

---

## 2. Core Entities & Field Specifications

### 2.1 User (`users`)
Represents human accounts across the platform. A single user account can simultaneously act as a consumer and manage one or more independent shops without account fragmentation.

- `id` (`TEXT`, PK, CUID): Primary identifier.
- `email` (`TEXT`, UNIQUE): Normalized unique email address.
- `email_verified` (`TIMESTAMP(3)`, Nullable): Timestamp when email ownership was confirmed.
- `name` (`TEXT`, Nullable): Full display name.
- `phone` (`TEXT`, Nullable): Direct contact phone.
- `image` (`TEXT`, Nullable): Avatar image URI.
- `status` (`AccountStatus`): Account state (`ACTIVE`, `PENDING_VERIFICATION`, `SUSPENDED`, `DEACTIVATED`). Defaults to `ACTIVE`.
- `created_at` / `updated_at`: Standard audit timestamps.

### 2.2 UserRole (`user_roles`)
Explicit join table enabling a flexible many-to-many role architecture.

- `id` (`TEXT`, PK, CUID): Unique record ID.
- `user_id` (`TEXT`, FK -> `users.id` ON DELETE CASCADE): Target user.
- `role` (`Role` enum): `CUSTOMER`, `SHOP_OWNER`, or `ADMIN`.
- `assigned_at` (`TIMESTAMP(3)`): Audit timestamp for when the role was granted.
- **Constraints**: `UNIQUE(user_id, role)` prevents duplicate role assignments.

### 2.3 Address (`addresses`)
A reusable, unified postal and geographical location entity serving user delivery profiles, billing profiles, and physical shop storefronts.

- `id` (`TEXT`, PK, CUID): Unique address ID.
- `user_id` (`TEXT`, Nullable, FK -> `users.id` ON DELETE CASCADE): Account owner for saved customer addresses (NULL for standalone storefront locations).
- `type` (`AddressType` enum): `CUSTOMER_SHIPPING`, `CUSTOMER_BILLING`, `SHOP_LOCATION`, `GENERAL`.
- `full_name` (`TEXT`, Nullable): Recipient or site contact.
- `company_name` (`TEXT`, Nullable): Business or storefront sign name.
- `street` (`TEXT`): Primary street line.
- `street2` (`TEXT`, Nullable): Suite, unit, floor, or building details.
- `city` (`TEXT`): City/municipality.
- `region` (`TEXT`, Nullable): Administrative department, province, or state.
- `postal_code` (`TEXT`): Postal/ZIP code.
- `country` (`TEXT`): ISO country code (defaults to `"FR"`).
- `phone` (`TEXT`, Nullable): Destination contact phone.
- `latitude` / `longitude` (`DOUBLE PRECISION`, Nullable): Geographic coordinates (WGS-84) for distance queries and geo-filtering.
- `is_default` (`BOOLEAN`): Default flag for customer checkout selections.

### 2.4 Shop (`shops`)
An independent merchant establishment. One user can own multiple shops, but each shop maintains its own verification lifecycle and inventory.

- `id` (`TEXT`, PK, CUID): Unique shop ID.
- `owner_id` (`TEXT`, FK -> `users.id` ON DELETE RESTRICT): User owning the shop.
- `name` (`TEXT`): Commercial name.
- `slug` (`TEXT`, UNIQUE): URL-safe platform-wide unique identifier (e.g., `boulangerie-du-marche`).
- `description` (`TEXT`, Nullable): Shop presentation and story.
- `logo` / `banner` (`TEXT`, Nullable): Brand image URIs.
- `contact_phone` (`TEXT`): Public or business phone.
- `contact_email` (`TEXT`, Nullable): Public customer service email.
- `address_id` (`TEXT`, UNIQUE, Nullable, FK -> `addresses.id` ON DELETE SET NULL): One-to-one storefront address.
- `status` (`ShopStatus` enum): Explicit verification status (`PENDING`, `VERIFIED`, `REJECTED`, `SUSPENDED`). Defaults to `PENDING`.
- `is_active` (`BOOLEAN`): Owner toggle for temporary closure/vacation mode without impacting verification status. Defaults to `true`.

### 2.5 Product (`products`)
Inventory listings. Every product belongs strictly to exactly one shop.

- `id` (`TEXT`, PK, CUID): Unique product ID.
- `shop_id` (`TEXT`, FK -> `shops.id` ON DELETE RESTRICT): Host shop.
- `name` (`TEXT`): Product title.
- `slug` (`TEXT`): Shop-scoped URL identifier.
- `description` (`TEXT`, Nullable): Detailed description.
- `sku` (`TEXT`, Nullable): Merchant-defined Stock Keeping Unit.
- `retail_price` (`DECIMAL(10,2)`): B2C price for ordinary consumers (CHECK >= 0).
- `professional_price` (`DECIMAL(10,2)`, Nullable): Optional B2B price for verified business owners (CHECK >= 0 or NULL).
- `stock_quantity` (`INTEGER`, Nullable): Available inventory count (CHECK >= 0 or NULL). NULL represents unmetered/on-demand stock.
- `status` (`ProductStatus` enum): `ACTIVE`, `INACTIVE`, `OUT_OF_STOCK`, `ARCHIVED`.
- `images` (`TEXT[]`): Array of product photo URIs.
- **Constraints**: `UNIQUE(shop_id, slug)` guarantees distinct vendor items can share names without collisions.

### 2.6 Category (`categories`) & ProductCategory (`product_categories`)
Taxonomy system supporting nested parent-child hierarchies and flexible multi-categorization.

- `Category`:
  - `id` (`TEXT`, PK, CUID): Unique category ID.
  - `name` (`TEXT`): Category display label.
  - `slug` (`TEXT`, UNIQUE): Category slug.
  - `description` (`TEXT`, Nullable): Category description.
  - `parent_id` (`TEXT`, Nullable, FK -> `categories.id` ON DELETE SET NULL): Parent category for nested hierarchical trees (e.g., Food -> Bakery -> Organic Breads).
- `ProductCategory` (Explicit Join Table):
  - `product_id` (`TEXT`, FK -> `products.id` ON DELETE CASCADE).
  - `category_id` (`TEXT`, FK -> `categories.id` ON DELETE RESTRICT).
  - `is_primary` (`BOOLEAN`): Flags the canonical primary category for breadcrumbs and primary catalog routing.
  - `assigned_at` (`TIMESTAMP(3)`): Audit timestamp.
  - **PK**: `(product_id, category_id)`.

### 2.7 Order (`orders`)
Single-vendor purchase contract. Represents a binding transaction between one buyer and one shop.

- `id` (`TEXT`, PK, CUID): Unique order ID.
- `order_number` (`TEXT`, UNIQUE): Human-readable reference number (e.g. `ORD-202611-0001`).
- `buyer_id` (`TEXT`, FK -> `users.id` ON DELETE RESTRICT): Ordering user.
- `shop_id` (`TEXT`, FK -> `shops.id` ON DELETE RESTRICT): Fulfillment shop.
- `status` (`OrderStatus` enum): `PENDING`, `ACCEPTED`, `REJECTED`, `PROCESSING`, `READY`, `COMPLETED`, `CANCELLED`.
- `subtotal` (`DECIMAL(12,2)`): Net sum of item subtotals (CHECK >= 0).
- `tax` (`DECIMAL(12,2)`): Computed taxes (CHECK >= 0). Defaults to 0.
- `total` (`DECIMAL(12,2)`): Final total amount (CHECK >= 0).
- `currency` (`TEXT`): ISO currency code (defaults to `"EUR"`).
- `delivery_address_id` (`TEXT`, Nullable, FK -> `addresses.id` ON DELETE SET NULL): Optional link to dynamic address.
- `delivery_address_snapshot` (`JSONB`, Nullable): Complete immutable JSON snapshot of recipient address at checkout time.
- `customer_notes` (`TEXT`, Nullable): Customer instructions.
- `shop_notes` (`TEXT`, Nullable): Private vendor fulfillment notes.

### 2.8 OrderItem (`order_items`)
Immutable item snapshot record preserving purchase prices and product names at transaction time.

- `id` (`TEXT`, PK, CUID): Unique item record ID.
- `order_id` (`TEXT`, FK -> `orders.id` ON DELETE CASCADE): Parent order.
- `product_id` (`TEXT`, Nullable, FK -> `products.id` ON DELETE SET NULL): Optional relation to active product catalog entry.
- `product_name` (`TEXT`): **Immutable snapshot** of product title at purchase.
- `product_sku` (`TEXT`, Nullable): **Immutable snapshot** of SKU at purchase.
- `quantity` (`INTEGER`): Number of units purchased (CHECK > 0).
- `unit_price` (`DECIMAL(10,2)`): **Immutable snapshot** of unit price applied (CHECK >= 0).
- `subtotal` (`DECIMAL(12,2)`): `quantity * unit_price` (CHECK >= 0).
- `price_type` (`PriceType` enum): Explicitly indicates whether order item was purchased at `RETAIL` or `PROFESSIONAL` rate.

---

## 3. Important Design Decisions & Rationales

### 3.1 Multi-Role User Architecture vs. Separate Accounts
- **Decision:** A single user holds multiple roles through `user_roles` (`User` 1-to-many `UserRole`).
- **Rationale:** Local shop owners are also everyday shoppers in their neighborhood. Forcing merchants to maintain separate customer and vendor logins creates authentication friction, duplicated profile data, and poor UX. By modeling roles as assignments, authorization layers can verify `SHOP_OWNER` rights when managing stores while seamlessly supporting consumer checkout under the same login.

### 3.2 Multi-Shop Ownership Support
- **Decision:** `shops.owner_id` is a non-unique foreign key (`User` 1-to-many `Shop`).
- **Rationale:** Independent business owners in a geographic district often operate more than one storefront (e.g. a bakery and a confectionery shop). The data model natively supports multi-store management under a single merchant credential.

### 3.3 Shop-Scoped Product Slugs
- **Decision:** Products use `@@unique([shop_id, slug])` instead of global slug uniqueness.
- **Rationale:** In a localized multi-vendor marketplace, numerous independent merchants offer common staple products (e.g., "Baguette Tradition", "Croissant au Beurre", "Café Espresso"). Global slug uniqueness would force the second shop to register awkward names like `baguette-tradition-1` or `baguette-tradition-shop-b`. Shop-scoped slugs allow clean, natural URLs: `/shops/[shopSlug]/products/[productSlug]`.

### 3.4 Decimal Precision for Financial Records
- **Decision:** All prices, taxes, and subtotals use PostgreSQL `DECIMAL(10,2)` or `DECIMAL(12,2)` rather than `FLOAT` or `DOUBLE PRECISION`.
- **Rationale:** Binary floating-point representation introduces IEEE 754 rounding artifacts (e.g. `0.1 + 0.2 = 0.30000000000000004`). In financial accounting and e-commerce transactions, exact arbitrary-precision arithmetic is non-negotiable.

### 3.5 Historical Order Preservation & Price Snapshots
- **Decision:** `OrderItem` records store snapshots of `product_name`, `product_sku`, `unit_price`, `subtotal`, and `price_type`. In addition, `orders.delivery_address_snapshot` stores a full JSONB snapshot.
- **Rationale:** Merchants regularly adjust prices, rename products, modify recipes, or discontinue catalog items. If an order references only live product relations, modifying a price in 2027 would retrospectively distort 2026 sales reports and invoice receipts. By preserving point-in-time snapshots with `ON DELETE SET NULL` on `product_id`, past receipts remain immutable legal records even if the product is later archived or deleted.

### 3.6 Explicit Shop Verification Lifecycle
- **Decision:** `ShopStatus` contains `PENDING`, `VERIFIED`, `REJECTED`, and `SUSPENDED`.
- **Rationale:** Holding the `SHOP_OWNER` role does **not** grant automatic platform publishing rights or access to B2B professional pricing. Each shop must be reviewed and explicitly marked `VERIFIED` by platform administrators. B2B wholesale pricing is strictly restricted on the server to users whose associated shop is `VERIFIED` and `ACTIVE`.

### 3.7 Single-Vendor Order Model
- **Decision:** Each `Order` record represents a purchase from exactly one shop (`shop_id`).
- **Rationale:** Multi-vendor orders require independent merchant fulfillment, separate readiness notifications, localized pickup/delivery coordination, and distinct invoice generation. In subsequent increments, a multi-vendor customer cart will be atomically split into separate vendor orders during checkout.

### 3.8 Referential Action Strategy
- Deleting a User or Shop with active or historical financial transactions is blocked via `ON DELETE RESTRICT` on `shops.owner_id`, `orders.buyer_id`, and `orders.shop_id`.
- Soft deletion / deactivation is encouraged through `account_status = DEACTIVATED`, `shops.is_active = false`, and `products.status = ARCHIVED`.
- Deleting a User cascades only to their personal saved addresses and role assignments (`ON DELETE CASCADE`), leaving no orphaned metadata.

---

## 4. Constraints and Indexing Strategy

### 4.1 Storage-Level Database Constraints
The following constraints are enforced directly in PostgreSQL via the migration script:

```sql
-- Product integrity
ALTER TABLE "products" ADD CONSTRAINT "products_retail_price_non_negative" CHECK ("retail_price" >= 0);
ALTER TABLE "products" ADD CONSTRAINT "products_professional_price_non_negative" CHECK ("professional_price" IS NULL OR "professional_price" >= 0);
ALTER TABLE "products" ADD CONSTRAINT "products_stock_quantity_non_negative" CHECK ("stock_quantity" IS NULL OR "stock_quantity" >= 0);

-- Order financial integrity
ALTER TABLE "orders" ADD CONSTRAINT "orders_subtotal_non_negative" CHECK ("subtotal" >= 0);
ALTER TABLE "orders" ADD CONSTRAINT "orders_tax_non_negative" CHECK ("tax" >= 0);
ALTER TABLE "orders" ADD CONSTRAINT "orders_total_non_negative" CHECK ("total" >= 0);

-- Order item integrity
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_quantity_positive" CHECK ("quantity" > 0);
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_unit_price_non_negative" CHECK ("unit_price" >= 0);
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_subtotal_non_negative" CHECK ("subtotal" >= 0);
```

### 4.2 Indexes
- **`users`**:
  - `users_email_key` (`UNIQUE`): Fast login lookup by email.
- **`user_roles`**:
  - `user_roles_user_id_idx`: Rapid role retrieval for authenticated sessions.
  - `user_roles_role_idx`: Filtering users by role for administration.
  - `user_roles_user_id_role_key` (`UNIQUE`): Ensures atomic role idempotency.
- **`addresses`**:
  - `addresses_user_id_idx`: Customer address book retrieval.
  - `addresses_city_postal_code_idx`: Localized search and area lookups.
  - `addresses_latitude_longitude_idx`: Distance-based geographical discovery queries.
- **`shops`**:
  - `shops_slug_key` (`UNIQUE`): Fast shop storefront routing by URL slug.
  - `shops_owner_id_idx`: Merchant dashboard store lookups.
  - `shops_status_idx`: Filtering verified storefronts for public directory queries.
  - `shops_is_active_idx`: Quick filtering of open/closed establishments.
- **`products`**:
  - `products_shop_id_slug_key` (`UNIQUE`): Product routing within shop namespace.
  - `products_shop_id_idx`: Vendor catalog listings.
  - `products_status_idx`: Catalog availability filtering.
  - `products_retail_price_idx`: Price range search and sorting.
  - `products_shop_id_sku_idx`: Fast inventory barcode/SKU lookups.
- **`categories`**:
  - `categories_slug_key` (`UNIQUE`): URL category page routing.
  - `categories_parent_id_idx`: Recursive taxonomy tree traversal.
- **`orders`**:
  - `orders_order_number_key` (`UNIQUE`): Order tracking lookups.
  - `orders_buyer_id_idx`: Customer order history.
  - `orders_shop_id_idx`: Merchant fulfillment queue.
  - `orders_status_idx`: Filtering active orders (e.g., `PROCESSING`, `READY`).
  - `orders_created_at_idx`: Chronological timeline sorting.
- **`order_items`**:
  - `order_items_order_id_idx`: Line items for order display.
  - `order_items_product_id_idx`: Product performance analytics.

---

## 5. Security & Authorization Rules for Future Application Layers

1. **Server-Side Price Validation:** Clients must never be permitted to specify `retail_price`, `professional_price`, or `subtotal` when creating orders. The server must retrieve current database prices and compute subtotals authoritatively.
2. **Professional Price Concealment:** In all public product queries, the `professional_price` field must be omitted or sanitized unless the requesting user holds `Role.SHOP_OWNER` and owns an active, `ShopStatus.VERIFIED` shop.
3. **Multi-Tenant Isolation:** All shop and product modifications must verify that `session.user.id == shop.owner_id` (or `Role.ADMIN`).
4. **Secret Protection:** The `User` model contains no password or authentication secrets. Hashed credentials and tokens are managed exclusively by Auth.js database adapters in isolated tables.

