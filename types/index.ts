/**
 * types/index.ts
 *
 * Shared TypeScript type definitions.
 *
 * This file contains both runtime enum values and type declarations.
 * It may be imported by both server and client modules.
 *
 * As the application grows, module-specific types reside in `modules/<domain>/types.ts`.
 */

import {
  Role,
  AccountStatus,
  ShopStatus,
  ProductStatus,
  OrderStatus,
  PriceType,
  AddressType,
} from "@prisma/client";

// Re-export Prisma enums as runtime values and types
export {
  Role,
  AccountStatus,
  ShopStatus,
  ProductStatus,
  OrderStatus,
  PriceType,
  AddressType,
};

export type {
  Role as RoleType,
  AccountStatus as AccountStatusType,
  ShopStatus as ShopStatusType,
  ProductStatus as ProductStatusType,
  OrderStatus as OrderStatusType,
  PriceType as PriceTypeType,
  AddressType as AddressTypeType,
};

// Backwards compatibility alias for code expecting UserRole
export type UserRole = Role;
export const UserRole = Role;

// ── User ──────────────────────────────────────────────────────────────────────

/** Public-safe user profile (no secrets or sensitive authentication data). */
export interface UserProfile {
  id: string;
  email: string;
  name: string | null;
  phone: string | null;
  image: string | null;
  status: AccountStatus;
  roles: Role[];
  createdAt: Date;
}

// ── Address ───────────────────────────────────────────────────────────────────

export interface AddressSummary {
  id: string;
  type: AddressType;
  fullName: string | null;
  companyName: string | null;
  street: string;
  street2: string | null;
  city: string;
  region: string | null;
  postalCode: string;
  country: string;
  phone: string | null;
  latitude: number | null;
  longitude: number | null;
  isDefault: boolean;
}

// ── Shop ──────────────────────────────────────────────────────────────────────

export interface ShopSummary {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  logo: string | null;
  banner: string | null;
  contactPhone: string;
  contactEmail: string | null;
  status: ShopStatus;
  isActive: boolean;
  address?: AddressSummary | null;
  createdAt: Date;
}

// ── Category ──────────────────────────────────────────────────────────────────

export interface CategorySummary {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  parentId: string | null;
}

// ── Product ───────────────────────────────────────────────────────────────────

export interface ProductSummary {
  id: string;
  shopId: string;
  name: string;
  slug: string;
  description: string | null;
  sku: string | null;
  retailPrice: string; // Serialized Decimal
  professionalPrice: string | null; // Serialized Decimal (B2B only)
  stockQuantity: number | null;
  status: ProductStatus;
  images: string[];
  createdAt: Date;
}

// ── Order ─────────────────────────────────────────────────────────────────────

export interface OrderItemSummary {
  id: string;
  orderId: string;
  productId: string | null;
  productName: string;
  productSku: string | null;
  quantity: number;
  unitPrice: string;
  subtotal: string;
  priceType: PriceType;
}

export interface OrderSummary {
  id: string;
  orderNumber: string;
  buyerId: string;
  shopId: string;
  status: OrderStatus;
  subtotal: string;
  tax: string;
  total: string;
  currency: string;
  createdAt: Date;
  items?: OrderItemSummary[];
}

// ── API Responses ─────────────────────────────────────────────────────────────

/** Standard success wrapper for API responses. */
export interface ApiSuccess<T> {
  ok: true;
  data: T;
}

/** Standard error wrapper for API responses. */
export interface ApiError {
  ok: false;
  error: {
    code: string;
    message: string;
    fieldErrors?: Record<string, string[]>;
  };
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

// ── Pagination ────────────────────────────────────────────────────────────────

export interface PaginationParams {
  page: number;
  perPage: number;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  perPage: number;
  totalPages: number;
}
