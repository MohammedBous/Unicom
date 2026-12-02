"use server";

import { db } from "@/lib/db";
import { getCurrentUser, requireUser, requireRole } from "@/modules/auth/session";
import {
  registerShopSchema,
  updateShopSchema,
  reviewShopSchema,
  type RegisterShopInput,
  type UpdateShopInput,
  type ReviewShopInput,
} from "./schemas";
import { ShopStatus, Role, AddressType, AccountStatus } from "@prisma/client";
import { slugify } from "@/lib/utils";

export interface ShopActionResult<T = unknown> {
  ok: boolean;
  data?: T;
  error?: string;
  fieldErrors?: Record<string, string[]>;
}

/**
 * Registers a new merchant storefront application.
 * Status is set to PENDING until reviewed by an administrator.
 */
export async function registerShopAction(
  rawInput: RegisterShopInput,
): Promise<ShopActionResult<{ id: string; name: string; slug: string }>> {
  const user = await getCurrentUser();
  if (!user) {
    return {
      ok: false,
      error: "You must be signed in to submit a shop application.",
    };
  }

  const parsed = registerShopSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Invalid shop information. Please correct the highlighted errors.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const data = parsed.data;
  const baseSlug = data.slug || slugify(data.name);

  try {
    // Generate unique slug if collision exists
    let finalSlug = baseSlug;
    let counter = 1;
    while (await db.shop.findUnique({ where: { slug: finalSlug } })) {
      finalSlug = `${baseSlug}-${counter++}`;
    }

    // Create address and shop record in atomic transaction
    const newShop = await db.$transaction(async (tx) => {
      const address = await tx.address.create({
        data: {
          userId: user.id,
          type: AddressType.SHOP_LOCATION,
          fullName: data.name,
          street: data.street,
          city: data.city,
          postalCode: data.postalCode,
          region: data.region || null,
          country: data.country || "FR",
          phone: data.contactPhone,
        },
      });

      const shop = await tx.shop.create({
        data: {
          ownerId: user.id,
          name: data.name,
          slug: finalSlug,
          description: data.description || null,
          contactPhone: data.contactPhone,
          contactEmail: data.contactEmail || user.email,
          addressId: address.id,
          status: ShopStatus.PENDING,
          isActive: true,
        },
        select: {
          id: true,
          name: true,
          slug: true,
        },
      });

      return shop;
    });

    return {
      ok: true,
      data: newShop,
    };
  } catch (error) {
    console.error("Failed to register shop:", error);
    return {
      ok: false,
      error: "Unable to submit shop application. Please try again later.",
    };
  }
}

/**
 * Updates shop profile and details. Only the shop owner or an administrator can update.
 */
export async function updateShopAction(
  shopId: string,
  rawInput: UpdateShopInput,
): Promise<ShopActionResult<{ id: string; name: string }>> {
  const user = await requireUser();

  const parsed = updateShopSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Invalid input.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const existingShop = await db.shop.findUnique({
    where: { id: shopId },
    select: { id: true, ownerId: true, name: true, addressId: true },
  });

  if (!existingShop) {
    return { ok: false, error: "Shop not found." };
  }

  // Authorization check: must be owner or admin
  const isOwner = existingShop.ownerId === user.id;
  const isAdmin = user.roles.includes(Role.ADMIN);
  if (!isOwner && !isAdmin) {
    return {
      ok: false,
      error: "Access denied: you do not have permission to manage this shop.",
    };
  }

  const data = parsed.data;

  try {
    const updated = await db.$transaction(async (tx) => {
      if (
        existingShop.addressId &&
        (data.street || data.city || data.postalCode || data.region || data.country)
      ) {
        await tx.address.update({
          where: { id: existingShop.addressId },
          data: {
            street: data.street,
            city: data.city,
            postalCode: data.postalCode,
            region: data.region,
            country: data.country,
            phone: data.contactPhone,
          },
        });
      }

      return await tx.shop.update({
        where: { id: shopId },
        data: {
          name: data.name,
          description: data.description,
          contactPhone: data.contactPhone,
          contactEmail: data.contactEmail,
          isActive: data.isActive,
        },
        select: { id: true, name: true },
      });
    });

    return { ok: true, data: updated };
  } catch (error) {
    console.error("Failed to update shop:", error);
    return { ok: false, error: "Failed to update shop profile." };
  }
}

/**
 * Admin action to review and verify, reject, or suspend a shop.
 * Approving a shop automatically assigns the SHOP_OWNER role to the owner.
 */
export async function reviewShopAction(
  rawInput: ReviewShopInput,
): Promise<ShopActionResult<{ id: string; status: ShopStatus }>> {
  const admin = await requireRole(Role.ADMIN);

  const parsed = reviewShopSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false, error: "Invalid review parameters." };
  }

  const { shopId, status } = parsed.data;

  try {
    const shop = await db.shop.findUnique({
      where: { id: shopId },
      select: { id: true, ownerId: true },
    });

    if (!shop) {
      return { ok: false, error: "Shop not found." };
    }

    const updated = await db.$transaction(async (tx) => {
      const s = await tx.shop.update({
        where: { id: shopId },
        data: { status },
        select: { id: true, status: true },
      });

      // If approved/verified, activate owner account and ensure owner has SHOP_OWNER role
      if (status === ShopStatus.VERIFIED) {
        await tx.user.update({
          where: { id: shop.ownerId },
          data: { status: AccountStatus.ACTIVE },
        });

        const hasRole = await tx.userRole.findUnique({
          where: {
            userId_role: {
              userId: shop.ownerId,
              role: Role.SHOP_OWNER,
            },
          },
        });

        if (!hasRole) {
          await tx.userRole.create({
            data: {
              userId: shop.ownerId,
              role: Role.SHOP_OWNER,
            },
          });
        }
      }

      return s;
    });

    return { ok: true, data: updated };
  } catch (error) {
    console.error("Failed to review shop:", error);
    return { ok: false, error: "Failed to update shop status." };
  }
}

