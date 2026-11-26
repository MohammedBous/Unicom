# Entity-Relationship Diagram

This document illustrates the relational architecture, cardinalities, and foreign keys for the LocalMarket database.

```mermaid
erDiagram
    User ||--o{ UserRole : "holds"
    User ||--o{ Address : "saves"
    User ||--o{ Shop : "owns"
    User ||--o{ Order : "places (buyer)"

    Address ||--o| Shop : "locates"
    Address ||--o{ Order : "delivers to"

    Shop ||--o{ Product : "offers"
    Shop ||--o{ Order : "fulfills"

    Category ||--o{ Category : "parent of"
    Category ||--o{ ProductCategory : "classifies"
    Product ||--o{ ProductCategory : "belongs to"

    Order ||--|{ OrderItem : "contains"
    Product ||--o{ OrderItem : "referenced by"

    User {
        string id PK "cuid"
        string email UK "unique email"
        datetime email_verified "timestamp"
        string name "optional display name"
        string phone "optional contact phone"
        string image "avatar URI"
        AccountStatus status "ACTIVE, PENDING_VERIFICATION, SUSPENDED, DEACTIVATED"
        datetime created_at
        datetime updated_at
    }

    UserRole {
        string id PK "cuid"
        string user_id FK "-> users.id"
        Role role "CUSTOMER, SHOP_OWNER, ADMIN"
        datetime assigned_at
    }

    Address {
        string id PK "cuid"
        string user_id FK "-> users.id (nullable)"
        AddressType type "CUSTOMER_SHIPPING, CUSTOMER_BILLING, SHOP_LOCATION, GENERAL"
        string full_name "recipient or contact"
        string company_name "storefront or business"
        string street "street line 1"
        string street2 "apartment, suite"
        string city "city / commune"
        string region "region / department"
        string postal_code "postal code"
        string country "ISO-2 default FR"
        string phone "contact phone"
        float latitude "WGS-84 coordinate"
        float longitude "WGS-84 coordinate"
        boolean is_default "default delivery address"
        datetime created_at
        datetime updated_at
    }

    Shop {
        string id PK "cuid"
        string owner_id FK "-> users.id"
        string name "commercial name"
        string slug UK "global unique slug"
        string description "merchant presentation"
        string logo "brand icon URI"
        string banner "storefront banner URI"
        string contact_phone "public phone"
        string contact_email "public email"
        string address_id FK "-> addresses.id (unique)"
        ShopStatus status "PENDING, VERIFIED, REJECTED, SUSPENDED"
        boolean is_active "storefront open/closed"
        datetime created_at
        datetime updated_at
    }

    Product {
        string id PK "cuid"
        string shop_id FK "-> shops.id"
        string name "product title"
        string slug "shop-scoped identifier"
        string description "item details"
        string sku "merchant SKU"
        decimal retail_price "B2C price (DECIMAL 10,2)"
        decimal professional_price "B2B price (DECIMAL 10,2)"
        integer stock_quantity "available count"
        ProductStatus status "ACTIVE, INACTIVE, OUT_OF_STOCK, ARCHIVED"
        string_array images "photo URIs"
        datetime created_at
        datetime updated_at
    }

    Category {
        string id PK "cuid"
        string name "category name"
        string slug UK "unique URL slug"
        string description "details"
        string parent_id FK "-> categories.id (self-ref)"
        datetime created_at
        datetime updated_at
    }

    ProductCategory {
        string product_id PK,FK "-> products.id"
        string category_id PK,FK "-> categories.id"
        boolean is_primary "canonical category flag"
        datetime assigned_at
    }

    Order {
        string id PK "cuid"
        string order_number UK "human order reference"
        string buyer_id FK "-> users.id"
        string shop_id FK "-> shops.id"
        OrderStatus status "PENDING, ACCEPTED, REJECTED, PROCESSING, READY, COMPLETED, CANCELLED"
        decimal subtotal "DECIMAL(12,2)"
        decimal tax "DECIMAL(12,2)"
        decimal total "DECIMAL(12,2)"
        string currency "ISO code default EUR"
        string delivery_address_id FK "-> addresses.id (nullable)"
        json delivery_address_snapshot "immutable JSON address"
        string customer_notes "instructions"
        string shop_notes "merchant fulfillment notes"
        datetime created_at
        datetime updated_at
    }

    OrderItem {
        string id PK "cuid"
        string order_id FK "-> orders.id"
        string product_id FK "-> products.id (nullable)"
        string product_name "immutable name snapshot"
        string product_sku "immutable SKU snapshot"
        integer quantity "item count (CHECK > 0)"
        decimal unit_price "immutable unit price (DECIMAL 10,2)"
        decimal subtotal "immutable item subtotal (DECIMAL 12,2)"
        PriceType price_type "RETAIL or PROFESSIONAL"
        datetime created_at
    }
```

---

## Relationship Cardinalities & Deletion Policies

| Relationship | Cardinality | Foreign Key | Referential Action (ON DELETE) | Business Rationale |
|---|---|---|---|---|
| `User` → `UserRole` | 1-to-many | `user_roles.user_id` | **CASCADE** | Role assignments are owned by the user and have no independent existence. |
| `User` → `Address` | 1-to-many | `addresses.user_id` | **CASCADE** | Saved customer delivery profiles are pruned if the user account is purged. |
| `User` → `Shop` | 1-to-many | `shops.owner_id` | **RESTRICT** | Prevents deleting a user account that owns established shops. |
| `User` → `Order` (Buyer) | 1-to-many | `orders.buyer_id` | **RESTRICT** | Prevents destroying binding commercial transactions and tax records. |
| `Address` → `Shop` | 1-to-1 | `shops.address_id` | **SET NULL** | Storefront location can be reassigned or unlinked without deleting the shop. |
| `Address` → `Order` | 1-to-many | `orders.delivery_address_id` | **SET NULL** | Order records preserve a permanent `delivery_address_snapshot` even if the dynamic address is modified or unlinked. |
| `Shop` → `Product` | 1-to-many | `products.shop_id` | **RESTRICT** | Prevents accidental deletion of a shop with an active catalog; inventory must be archived first. |
| `Shop` → `Order` | 1-to-many | `orders.shop_id` | **RESTRICT** | Prevents deleting a vendor establishment with historical order liabilities. |
| `Category` → `Category` | 1-to-many | `categories.parent_id` | **SET NULL** | Deleting a parent category unlinks children into root categories without cascading destruction. |
| `Product` → `ProductCategory` | 1-to-many | `product_categories.product_id` | **CASCADE** | Catalog associations are deleted when the product is purged. |
| `Category` → `ProductCategory` | 1-to-many | `product_categories.category_id` | **RESTRICT** | A category containing active products cannot be dropped until items are recategorized. |
| `Order` → `OrderItem` | 1-to-many | `order_items.order_id` | **CASCADE** | Order line items belong strictly to the parent order header. |
| `Product` → `OrderItem` | 1-to-many | `order_items.product_id` | **SET NULL** | Historical purchase records preserve immutable snapshots of `product_name`, `unit_price`, and `price_type` even if the original product is archived or deleted. |

