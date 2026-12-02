"use server";

import { db } from "@/lib/db";
import { requireRole } from "@/modules/auth/session";
import { slugify } from "@/lib/utils";
import { AccountStatus, ProductStatus, Role, ShopStatus } from "@prisma/client";
import { z } from "zod";

export interface AdminActionResult<T = unknown> {
  ok: boolean;
  data?: T;
  error?: string;
}

const userStatusSchema = z.object({
  userId: z.string().min(1),
  status: z.nativeEnum(AccountStatus),
});

const productStatusSchema = z.object({
  productId: z.string().min(1),
  status: z.nativeEnum(ProductStatus),
});

const createCategorySchema = z.object({
  name: z.string().trim().min(2, "Category name must be at least 2 characters").max(80),
  description: z.string().trim().max(300).optional(),
});

/**
 * Approves a pending shop owner account so they can sign in and access their dashboard.
 * Also activates any pending shop they registered during onboarding.
 */
export async function approveUserLoginAction(
  userId: string,
): Promise<AdminActionResult<{ userId: string; status: AccountStatus }>> {
  await requireRole(Role.ADMIN);

  if (!userId) {
    return { ok: false, error: "Invalid user ID." };
  }

  try {
    await db.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: userId },
        data: { status: AccountStatus.ACTIVE },
      });

      const hasShopRole = await tx.userRole.findUnique({
        where: {
          userId_role: {
            userId,
            role: Role.SHOP_OWNER,
          },
        },
      });

      if (!hasShopRole) {
        await tx.userRole.create({
          data: {
            userId,
            role: Role.SHOP_OWNER,
          },
        });
      }

      // Also verify any pending shops belonging to this owner
      await tx.shop.updateMany({
        where: { ownerId: userId, status: ShopStatus.PENDING },
        data: { status: ShopStatus.VERIFIED },
      });
    });

    return { ok: true, data: { userId, status: AccountStatus.ACTIVE } };
  } catch (error) {
    console.error("Failed to approve user login:", error);
    return { ok: false, error: "Failed to approve account." };
  }
}

/**
 * Updates a user's account status (ACTIVE, SUSPENDED, DEACTIVATED).
 */
export async function updateUserStatusAdminAction(
  rawInput: z.infer<typeof userStatusSchema>,
): Promise<AdminActionResult<{ userId: string; status: AccountStatus }>> {
  const admin = await requireRole(Role.ADMIN);

  const parsed = userStatusSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false, error: "Invalid parameters." };
  }

  const { userId, status } = parsed.data;
  if (userId === admin.id && status !== AccountStatus.ACTIVE) {
    return { ok: false, error: "You cannot suspend or deactivate your own admin account." };
  }

  try {
    await db.user.update({
      where: { id: userId },
      data: { status },
    });

    return { ok: true, data: { userId, status } };
  } catch (error) {
    console.error("Failed to update user status:", error);
    return { ok: false, error: "Failed to update user status." };
  }
}

/**
 * Updates a product's visibility/availability status from the admin console.
 */
export async function updateProductStatusAdminAction(
  rawInput: z.infer<typeof productStatusSchema>,
): Promise<AdminActionResult<{ productId: string; status: ProductStatus }>> {
  await requireRole(Role.ADMIN);

  const parsed = productStatusSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false, error: "Invalid product status parameters." };
  }

  try {
    await db.product.update({
      where: { id: parsed.data.productId },
      data: { status: parsed.data.status },
    });

    return { ok: true, data: parsed.data };
  } catch (error) {
    console.error("Failed to update product status:", error);
    return { ok: false, error: "Failed to update product status." };
  }
}

/**
 * Creates a new marketplace category.
 */
export async function createCategoryAdminAction(
  rawInput: z.infer<typeof createCategorySchema>,
): Promise<AdminActionResult<{ id: string; name: string; slug: string; description: string | null }>> {
  await requireRole(Role.ADMIN);

  const parsed = createCategorySchema.safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || "Invalid category name." };
  }

  const slug = slugify(parsed.data.name);

  try {
    const existing = await db.category.findUnique({ where: { slug } });
    if (existing) {
      return { ok: false, error: "A category with this name already exists." };
    }

    const category = await db.category.create({
      data: {
        name: parsed.data.name,
        slug,
        description: parsed.data.description || null,
      },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
      },
    });

    return { ok: true, data: category };
  } catch (error) {
    console.error("Failed to create category:", error);
    return { ok: false, error: "Failed to create category." };
  }
}
