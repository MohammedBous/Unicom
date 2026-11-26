import { z } from "zod";
import { ShopStatus } from "@prisma/client";

export const registerShopSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Shop name must be at least 2 characters")
    .max(100, "Shop name cannot exceed 100 characters"),
  slug: z
    .string()
    .trim()
    .min(2, "Slug must be at least 2 characters")
    .max(120, "Slug cannot exceed 120 characters")
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug must contain only lowercase alphanumeric characters and hyphens",
    )
    .optional(),
  description: z
    .string()
    .trim()
    .max(1000, "Description cannot exceed 1000 characters")
    .optional(),
  category: z
    .string()
    .trim()
    .min(2, "Category is required")
    .max(100, "Category cannot exceed 100 characters"),
  contactPhone: z
    .string()
    .trim()
    .min(6, "Valid phone number is required")
    .max(30, "Phone number cannot exceed 30 characters"),
  contactEmail: z
    .string()
    .trim()
    .email("Invalid contact email address")
    .optional()
    .or(z.literal("")),
  street: z
    .string()
    .trim()
    .min(3, "Street address must be at least 3 characters")
    .max(200, "Street address cannot exceed 200 characters"),
  city: z
    .string()
    .trim()
    .min(2, "City must be at least 2 characters")
    .max(100, "City cannot exceed 100 characters"),
  postalCode: z
    .string()
    .trim()
    .min(3, "Postal code is required")
    .max(20, "Postal code cannot exceed 20 characters"),
  region: z
    .string()
    .trim()
    .max(100, "Region cannot exceed 100 characters")
    .optional(),
  country: z
    .string()
    .trim()
    .length(2, "Country must be a 2-letter ISO code (e.g. FR)")
    .default("FR"),
  openingHours: z
    .string()
    .trim()
    .max(200, "Opening hours cannot exceed 200 characters")
    .optional(),
});

export type RegisterShopInput = z.infer<typeof registerShopSchema>;

export const updateShopSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  description: z.string().trim().max(1000).optional().nullable(),
  contactPhone: z.string().trim().min(6).max(30).optional(),
  contactEmail: z.string().trim().email().optional().nullable().or(z.literal("")),
  street: z.string().trim().min(3).max(200).optional(),
  city: z.string().trim().min(2).max(100).optional(),
  postalCode: z.string().trim().min(3).max(20).optional(),
  region: z.string().trim().max(100).optional().nullable(),
  country: z.string().trim().length(2).optional(),
  openingHours: z.string().trim().max(200).optional(),
  isActive: z.boolean().optional(),
});

export type UpdateShopInput = z.infer<typeof updateShopSchema>;

export const reviewShopSchema = z.object({
  shopId: z.string().min(1, "Shop ID is required"),
  status: z.enum([
    ShopStatus.VERIFIED,
    ShopStatus.REJECTED,
    ShopStatus.SUSPENDED,
    ShopStatus.PENDING,
  ]),
  notes: z.string().trim().max(500).optional(),
});

export type ReviewShopInput = z.infer<typeof reviewShopSchema>;

