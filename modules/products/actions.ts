"use server";

import { db } from "@/lib/db";
import { requireUser } from "@/modules/auth/session";
import {
  createProductSchema,
  updateProductSchema,
  type CreateProductInput,
  type UpdateProductInput,
} from "./schemas";
import { Role, ProductStatus, ShopStatus } from "@prisma/client";
import { slugify } from "@/lib/utils";
import { Decimal } from "@prisma/client/runtime/library";

export interface ProductActionResult<T = unknown> {
  ok: boolean;
  data?: T;
  error?: string;
  fieldErrors?: Record<string, string[]>;
}

/**
 * Creates a new product for a specific vendor shop.
 * Enforces that only the shop owner or an administrator can add products.
 */
export async function createProductAction(
  rawInput: CreateProductInput,
): Promise<ProductActionResult<{ id: string; name: string; slug: string }>> {
  const user = await requireUser();

  const parsed = createProductSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Invalid product information.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const data = parsed.data;

  // Authorization check: User must own data.shopId or be an ADMIN
  const shop = await db.shop.findUnique({
    where: { id: data.shopId },
    select: { id: true, ownerId: true, status: true },
  });

  if (!shop) {
    return { ok: false, error: "Associated shop not found." };
  }

  const isOwner = shop.ownerId === user.id;
  const isAdmin = user.roles.includes(Role.ADMIN);
  if (!isOwner && !isAdmin) {
    return {
      ok: false,
      error: "Access denied: you do not have permission to add products to this shop.",
    };
  }

  if (shop.status !== ShopStatus.VERIFIED && !isAdmin) {
    return {
      ok: false,
      error: "Your shop must be approved by an administrator before you can add products.",
    };
  }

  const baseSlug = data.slug || slugify(data.name);

  try {
    // Generate unique slug scoped to this shop
    let finalSlug = baseSlug;
    let counter = 1;
    while (
      await db.product.findUnique({
        where: { shopId_slug: { shopId: data.shopId, slug: finalSlug } },
      })
    ) {
      finalSlug = `${baseSlug}-${counter++}`;
    }

    const newProduct = await db.$transaction(async (tx) => {
      // Find or create category
      let category = await tx.category.findUnique({
        where: { slug: slugify(data.category) },
      });

      if (!category) {
        category = await tx.category.create({
          data: {
            name: data.category,
            slug: slugify(data.category),
          },
        });
      }

      const product = await tx.product.create({
        data: {
          shopId: data.shopId,
          name: data.name,
          slug: finalSlug,
          description: data.description || null,
          sku: data.sku || null,
          retailPrice: new Decimal(data.retailPrice),
          professionalPrice: data.professionalPrice
            ? new Decimal(data.professionalPrice)
            : null,
          stockQuantity: data.stockQuantity,
          status: data.status,
          images: data.images,
          categories: {
            create: {
              categoryId: category.id,
              isPrimary: true,
            },
          },
        },
        select: {
          id: true,
          name: true,
          slug: true,
        },
      });

      return product;
    });

    return { ok: true, data: newProduct };
  } catch (error) {
    console.error("Failed to create product:", error);
    return { ok: false, error: "Failed to create product. Please try again." };
  }
}

/**
 * Updates an existing product. Ensures user is shop owner or admin.
 */
export async function updateProductAction(
  rawInput: UpdateProductInput,
): Promise<ProductActionResult<{ id: string; name: string }>> {
  const user = await requireUser();

  const parsed = updateProductSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Invalid update data.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const data = parsed.data;

  const product = await db.product.findUnique({
    where: { id: data.productId },
    include: { shop: { select: { ownerId: true } } },
  });

  if (!product) {
    return { ok: false, error: "Product not found." };
  }

  const isOwner = product.shop.ownerId === user.id;
  const isAdmin = user.roles.includes(Role.ADMIN);
  if (!isOwner && !isAdmin) {
    return {
      ok: false,
      error: "Access denied: you do not have permission to edit this product.",
    };
  }

  try {
    const updated = await db.product.update({
      where: { id: data.productId },
      data: {
        name: data.name,
        description: data.description,
        sku: data.sku,
        retailPrice: data.retailPrice ? new Decimal(data.retailPrice) : undefined,
        professionalPrice:
          data.professionalPrice !== undefined
            ? data.professionalPrice
              ? new Decimal(data.professionalPrice)
              : null
            : undefined,
        stockQuantity: data.stockQuantity,
        images: data.images,
        status: data.status,
      },
      select: { id: true, name: true },
    });

    return { ok: true, data: updated };
  } catch (error) {
    console.error("Failed to update product:", error);
    return { ok: false, error: "Failed to update product." };
  }
}

/**
 * Toggles product availability status (ACTIVE vs INACTIVE / ARCHIVED).
 * Preserves historical orders by archiving instead of hard deleting.
 */
export async function toggleProductStatusAction(
  productId: string,
  newStatus: ProductStatus,
): Promise<ProductActionResult<{ id: string; status: ProductStatus }>> {
  const user = await requireUser();

  const product = await db.product.findUnique({
    where: { id: productId },
    include: { shop: { select: { ownerId: true } } },
  });

  if (!product) {
    return { ok: false, error: "Product not found." };
  }

  const isOwner = product.shop.ownerId === user.id;
  const isAdmin = user.roles.includes(Role.ADMIN);
  if (!isOwner && !isAdmin) {
    return { ok: false, error: "Access denied." };
  }

  try {
    const updated = await db.product.update({
      where: { id: productId },
      data: { status: newStatus },
      select: { id: true, status: true },
    });

    return { ok: true, data: updated };
  } catch (error) {
    console.error("Failed to change product status:", error);
    return { ok: false, error: "Failed to update product status." };
  }
}

