import { z } from "zod";
import { ProductStatus } from "@prisma/client";

const imageUrlOrPath = z
  .string()
  .trim()
  .refine(
    (val) => val.startsWith("/") || /^https?:\/\/.+/i.test(val),
    "Image must be a valid URL or relative path",
  );

export const createProductSchema = z.object({
  shopId: z.string().min(1, "Shop ID is required"),
  name: z
    .string()
    .trim()
    .min(2, "Product name must be at least 2 characters")
    .max(120, "Product name cannot exceed 120 characters"),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(150)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase alphanumeric with hyphens")
    .optional(),
  description: z
    .string()
    .trim()
    .max(2000, "Description cannot exceed 2000 characters")
    .optional(),
  sku: z.string().trim().max(50).optional(),
  category: z
    .string()
    .trim()
    .min(2, "Category is required")
    .max(100),
  retailPrice: z
    .number({ invalid_type_error: "Retail price must be a number" })
    .positive("Retail price must be greater than zero")
    .max(100000, "Price exceeds maximum allowable limit"),
  professionalPrice: z
    .number({ invalid_type_error: "Professional price must be a number" })
    .positive("Professional price must be greater than zero")
    .max(100000, "Price exceeds maximum allowable limit")
    .optional()
    .nullable(),
  stockQuantity: z
    .number()
    .int("Stock must be an integer")
    .min(0, "Stock quantity cannot be negative")
    .default(0),
  images: z.array(imageUrlOrPath).default([]),
  status: z
    .enum([
      ProductStatus.ACTIVE,
      ProductStatus.INACTIVE,
      ProductStatus.OUT_OF_STOCK,
      ProductStatus.ARCHIVED,
    ])
    .default(ProductStatus.ACTIVE),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;

export const updateProductSchema = z.object({
  productId: z.string().min(1, "Product ID is required"),
  name: z.string().trim().min(2).max(120).optional(),
  description: z.string().trim().max(2000).optional().nullable(),
  sku: z.string().trim().max(50).optional().nullable(),
  category: z.string().trim().min(2).max(100).optional(),
  retailPrice: z.number().positive().max(100000).optional(),
  professionalPrice: z.number().positive().max(100000).optional().nullable(),
  stockQuantity: z.number().int().min(0).optional(),
  images: z.array(imageUrlOrPath).optional(),
  status: z
    .enum([
      ProductStatus.ACTIVE,
      ProductStatus.INACTIVE,
      ProductStatus.OUT_OF_STOCK,
      ProductStatus.ARCHIVED,
    ])
    .optional(),
});

export type UpdateProductInput = z.infer<typeof updateProductSchema>;

export const productFilterSchema = z.object({
  query: z.string().trim().optional(),
  category: z.string().trim().optional(),
  shopSlug: z.string().trim().optional(),
  minPrice: z.number().min(0).optional(),
  maxPrice: z.number().positive().optional(),
  inStockOnly: z.boolean().optional(),
  sort: z.enum(["newest", "price_asc", "price_desc", "name_asc"]).default("newest"),
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(50).default(20),
});

export type ProductFilterInput = z.infer<typeof productFilterSchema>;

