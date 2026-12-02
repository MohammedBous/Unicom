import { db } from "@/lib/db";
import { Role, AccountStatus, ProductStatus, ShopStatus } from "@prisma/client";

export interface AdminUserDTO {
  id: string;
  name: string | null;
  email: string;
  status: AccountStatus;
  roles: Role[];
  shopCount: number;
  shopNames: string[];
  createdAt: string;
}

export interface AdminProductDTO {
  id: string;
  name: string;
  slug: string;
  shopId: string;
  shopName: string;
  shopSlug: string;
  retailPrice: number;
  professionalPrice: number | null;
  stockQuantity: number | null;
  status: ProductStatus;
  createdAt: string;
}

export interface AdminCategoryDTO {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  productCount: number;
}

export async function getAllUsersAdmin(): Promise<AdminUserDTO[]> {
  try {
    const users = await db.user.findMany({
      include: {
        roles: { select: { role: true } },
        shops: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 200,
    });

    return users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      status: u.status,
      roles: u.roles.map((r) => r.role),
      shopCount: u.shops.length,
      shopNames: u.shops.map((s) => s.name),
      createdAt: u.createdAt.toISOString(),
    }));
  } catch (err) {
    console.error("Failed to load admin users:", err);
    return [];
  }
}

export async function getAllProductsAdmin(): Promise<AdminProductDTO[]> {
  try {
    const products = await db.product.findMany({
      include: {
        shop: { select: { name: true, slug: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 200,
    });

    return products.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      shopId: p.shopId,
      shopName: p.shop.name,
      shopSlug: p.shop.slug,
      retailPrice: Number(p.retailPrice),
      professionalPrice: p.professionalPrice ? Number(p.professionalPrice) : null,
      stockQuantity: p.stockQuantity,
      status: p.status,
      createdAt: p.createdAt.toISOString(),
    }));
  } catch (err) {
    console.error("Failed to load admin products:", err);
    return [];
  }
}

export async function getAllCategoriesAdmin(): Promise<AdminCategoryDTO[]> {
  try {
    const categories = await db.category.findMany({
      include: {
        _count: { select: { products: true } },
      },
      orderBy: { name: "asc" },
    });

    return categories.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description,
      productCount: c._count.products,
    }));
  } catch (err) {
    console.error("Failed to load admin categories:", err);
    return [];
  }
}
