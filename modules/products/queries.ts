import { db } from "@/lib/db";
import { ProductDTO } from "./types";
import { SAMPLE_PRODUCTS, SAMPLE_SHOPS } from "@/modules/marketplace/sample-data";
import { canViewProfessionalPricing, UserSessionContext } from "@/modules/marketplace/permissions";
import { ProductStatus } from "@prisma/client";

export interface GetProductsOptions {
  query?: string;
  category?: string;
  shopSlug?: string;
  minPrice?: number;
  maxPrice?: number;
  inStockOnly?: boolean;
  sort?: "newest" | "price_asc" | "price_desc" | "name_asc";
  status?: ProductStatus;
  limit?: number;
  offset?: number;
}

export async function getProducts(
  options: GetProductsOptions = {},
  user?: UserSessionContext | null,
): Promise<ProductDTO[]> {
  const canSeePro = canViewProfessionalPricing(user);

  try {
    const where: any = {};

    if (options.status) {
      where.status = options.status;
    } else {
      where.status = ProductStatus.ACTIVE;
    }

    if (options.shopSlug) {
      where.shop = { slug: options.shopSlug };
    }

    if (options.query) {
      where.OR = [
        { name: { contains: options.query, mode: "insensitive" } },
        { description: { contains: options.query, mode: "insensitive" } },
      ];
    }

    if (options.category) {
      where.categories = {
        some: {
          category: {
            slug: { equals: options.category },
          },
        },
      };
    }

    if (options.minPrice !== undefined || options.maxPrice !== undefined) {
      where.retailPrice = {};
      if (options.minPrice !== undefined) where.retailPrice.gte = options.minPrice;
      if (options.maxPrice !== undefined) where.retailPrice.lte = options.maxPrice;
    }

    if (options.inStockOnly) {
      where.stockQuantity = { gt: 0 };
    }

    let orderBy: any = { createdAt: "desc" };
    if (options.sort === "price_asc") orderBy = { retailPrice: "asc" };
    if (options.sort === "price_desc") orderBy = { retailPrice: "desc" };
    if (options.sort === "name_asc") orderBy = { name: "asc" };

    const products = await db.product.findMany({
      where,
      include: {
        shop: { select: { id: true, name: true, slug: true } },
        categories: { include: { category: true } },
      },
      orderBy,
      take: options.limit || 50,
      skip: options.offset || 0,
    });

    if (products.length > 0) {
      return products.map((p) => {
        const primaryCat =
          p.categories.find((c) => c.isPrimary)?.category?.name ||
          p.categories[0]?.category?.name ||
          "General";

        return {
          id: p.id,
          shopId: p.shopId,
          shopName: p.shop.name,
          shopSlug: p.shop.slug,
          name: p.name,
          slug: p.slug,
          description: p.description,
          sku: p.sku,
          category: primaryCat,
          retailPrice: Number(p.retailPrice),
          // Strict server-side dual pricing access control
          professionalPrice: canSeePro && p.professionalPrice ? Number(p.professionalPrice) : null,
          stockQuantity: p.stockQuantity,
          inStock: (p.stockQuantity ?? 0) > 0,
          status: p.status,
          images: p.images,
          createdAt: p.createdAt,
          updatedAt: p.updatedAt,
        };
      });
    }
  } catch (error) {
    // If DB is offline, fall back to realistic sample dataset
  }

  // Fallback to sample data with strict authorization sanitization
  let list = SAMPLE_PRODUCTS.map((p) => ({
    id: p.id,
    shopId: p.shopId,
    shopName: p.shopName,
    shopSlug: p.shopSlug,
    name: p.name,
    slug: p.slug,
    description: p.description,
    sku: `SKU-${p.id}`,
    category: p.category,
    retailPrice: p.retailPrice,
    // Strict server-side dual pricing access control
    professionalPrice: canSeePro && p.professionalPrice ? p.professionalPrice : null,
    stockQuantity: p.stockQuantity,
    inStock: p.inStock,
    status: ProductStatus.ACTIVE,
    images: p.imageUrl ? [p.imageUrl] : [],
    unit: p.unit,
    origin: p.origin,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }));

  if (options.shopSlug) {
    list = list.filter((p) => p.shopSlug === options.shopSlug);
  }

  if (options.query) {
    const q = options.query.toLowerCase();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q) ||
        p.shopName.toLowerCase().includes(q),
    );
  }

  if (options.category) {
    const cat = options.category.toLowerCase();
    list = list.filter((p) => p.category.toLowerCase().includes(cat));
  }

  if (options.minPrice !== undefined) {
    list = list.filter((p) => p.retailPrice >= options.minPrice!);
  }

  if (options.maxPrice !== undefined) {
    list = list.filter((p) => p.retailPrice <= options.maxPrice!);
  }

  if (options.inStockOnly) {
    list = list.filter((p) => p.inStock);
  }

  if (options.sort === "price_asc") {
    list.sort((a, b) => a.retailPrice - b.retailPrice);
  } else if (options.sort === "price_desc") {
    list.sort((a, b) => b.retailPrice - a.retailPrice);
  } else if (options.sort === "name_asc") {
    list.sort((a, b) => a.name.localeCompare(b.name));
  }

  return list;
}

export async function getProductBySlug(
  slug: string,
  user?: UserSessionContext | null,
): Promise<ProductDTO | null> {
  const canSeePro = canViewProfessionalPricing(user);

  try {
    const p = await db.product.findFirst({
      where: { slug },
      include: {
        shop: { select: { id: true, name: true, slug: true } },
        categories: { include: { category: true } },
      },
    });

    if (p) {
      const primaryCat =
        p.categories.find((c) => c.isPrimary)?.category?.name ||
        p.categories[0]?.category?.name ||
        "General";

      return {
        id: p.id,
        shopId: p.shopId,
        shopName: p.shop.name,
        shopSlug: p.shop.slug,
        name: p.name,
        slug: p.slug,
        description: p.description,
        sku: p.sku,
        category: primaryCat,
        retailPrice: Number(p.retailPrice),
        professionalPrice: canSeePro && p.professionalPrice ? Number(p.professionalPrice) : null,
        stockQuantity: p.stockQuantity,
        inStock: (p.stockQuantity ?? 0) > 0,
        status: p.status,
        images: p.images,
        createdAt: p.createdAt,
        updatedAt: p.updatedAt,
      };
    }
  } catch {
    // Fallback
  }

  const sample = SAMPLE_PRODUCTS.find((p) => p.slug === slug || p.id === slug);
  if (!sample) return null;

  return {
    id: sample.id,
    shopId: sample.shopId,
    shopName: sample.shopName,
    shopSlug: sample.shopSlug,
    name: sample.name,
    slug: sample.slug,
    description: sample.description,
    sku: `SKU-${sample.id}`,
    category: sample.category,
    retailPrice: sample.retailPrice,
    professionalPrice: canSeePro && sample.professionalPrice ? sample.professionalPrice : null,
    stockQuantity: sample.stockQuantity,
    inStock: sample.inStock,
    status: ProductStatus.ACTIVE,
    images: sample.imageUrl ? [sample.imageUrl] : [],
    unit: sample.unit,
    origin: sample.origin,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export async function getShopProducts(
  shopIdOrSlug: string,
  user?: UserSessionContext | null,
): Promise<ProductDTO[]> {
  const canSeePro = canViewProfessionalPricing(user);

  try {
    const products = await db.product.findMany({
      where: {
        OR: [{ shopId: shopIdOrSlug }, { shop: { slug: shopIdOrSlug } }],
      },
      include: {
        shop: { select: { id: true, name: true, slug: true } },
        categories: { include: { category: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    if (products.length > 0) {
      return products.map((p) => ({
        id: p.id,
        shopId: p.shopId,
        shopName: p.shop.name,
        shopSlug: p.shop.slug,
        name: p.name,
        slug: p.slug,
        description: p.description,
        sku: p.sku,
        category: p.categories[0]?.category?.name || "General",
        retailPrice: Number(p.retailPrice),
        professionalPrice: canSeePro && p.professionalPrice ? Number(p.professionalPrice) : null,
        stockQuantity: p.stockQuantity,
        inStock: (p.stockQuantity ?? 0) > 0,
        status: p.status,
        images: p.images,
        createdAt: p.createdAt,
        updatedAt: p.updatedAt,
      }));
    }
  } catch {
    // Fallback
  }

  return SAMPLE_PRODUCTS.filter(
    (p) => p.shopId === shopIdOrSlug || p.shopSlug === shopIdOrSlug,
  ).map((p) => ({
    id: p.id,
    shopId: p.shopId,
    shopName: p.shopName,
    shopSlug: p.shopSlug,
    name: p.name,
    slug: p.slug,
    description: p.description,
    sku: `SKU-${p.id}`,
    category: p.category,
    retailPrice: p.retailPrice,
    professionalPrice: canSeePro && p.professionalPrice ? p.professionalPrice : null,
    stockQuantity: p.stockQuantity,
    inStock: p.inStock,
    status: ProductStatus.ACTIVE,
    images: p.imageUrl ? [p.imageUrl] : [],
    unit: p.unit,
    origin: p.origin,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }));
}

