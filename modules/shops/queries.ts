import { db } from "@/lib/db";
import { ShopDTO } from "./types";
import { SAMPLE_SHOPS } from "@/modules/marketplace/sample-data";
import { ShopStatus } from "@prisma/client";

export interface GetShopsOptions {
  query?: string;
  category?: string;
  city?: string;
  status?: ShopStatus;
  limit?: number;
  offset?: number;
}

export async function getShops(options: GetShopsOptions = {}): Promise<ShopDTO[]> {
  try {
    const where: any = {};
    if (options.status) {
      where.status = options.status;
    } else {
      // By default, public discovery only shows verified and active shops
      where.status = ShopStatus.VERIFIED;
      where.isActive = true;
    }

    if (options.query) {
      where.OR = [
        { name: { contains: options.query, mode: "insensitive" } },
        { description: { contains: options.query, mode: "insensitive" } },
      ];
    }

    if (options.city) {
      where.address = {
        city: { contains: options.city, mode: "insensitive" },
      };
    }

    const shops = await db.shop.findMany({
      where,
      include: {
        address: true,
        _count: {
          select: { products: true },
        },
      },
      orderBy: { createdAt: "desc" },
      take: options.limit || 50,
      skip: options.offset || 0,
    });

    if (shops.length > 0) {
      return shops.map((s) => ({
        id: s.id,
        ownerId: s.ownerId,
        name: s.name,
        slug: s.slug,
        description: s.description,
        logo: s.logo,
        banner: s.banner,
        contactPhone: s.contactPhone,
        contactEmail: s.contactEmail,
        status: s.status,
        isActive: s.isActive,
        address: s.address
          ? {
              street: s.address.street,
              street2: s.address.street2,
              city: s.address.city,
              region: s.address.region,
              postalCode: s.address.postalCode,
              country: s.address.country,
            }
          : null,
        productCount: s._count.products,
        createdAt: s.createdAt,
        updatedAt: s.updatedAt,
      }));
    }
  } catch (error) {
    // If DB is offline or not yet connected, fall back to sample dataset
  }

  // Fallback to sample shops
  return SAMPLE_SHOPS.map((s) => ({
    id: s.id,
    ownerId: "sample-owner",
    name: s.name,
    slug: s.slug,
    description: s.description,
    logo: s.imageUrl,
    banner: s.imageUrl,
    contactPhone: s.phone,
    contactEmail: s.email,
    status: s.verified ? ShopStatus.VERIFIED : ShopStatus.PENDING,
    isActive: true,
    address: {
      street: s.address,
      city: s.city,
      region: s.region,
      postalCode: "75000",
      country: "FR",
    },
    productCount: s.productCount,
    openingHours: s.openingHours,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  })).filter((s) => {
    if (options.query) {
      const q = options.query.toLowerCase();
      if (!s.name.toLowerCase().includes(q) && !s.description?.toLowerCase().includes(q)) {
        return false;
      }
    }
    if (options.city && s.address) {
      if (!s.address.city.toLowerCase().includes(options.city.toLowerCase())) {
        return false;
      }
    }
    return true;
  });
}

export async function getShopBySlug(slug: string): Promise<ShopDTO | null> {
  try {
    const s = await db.shop.findUnique({
      where: { slug },
      include: {
        address: true,
        _count: {
          select: { products: true },
        },
      },
    });

    if (s) {
      return {
        id: s.id,
        ownerId: s.ownerId,
        name: s.name,
        slug: s.slug,
        description: s.description,
        logo: s.logo,
        banner: s.banner,
        contactPhone: s.contactPhone,
        contactEmail: s.contactEmail,
        status: s.status,
        isActive: s.isActive,
        address: s.address
          ? {
              street: s.address.street,
              street2: s.address.street2,
              city: s.address.city,
              region: s.address.region,
              postalCode: s.address.postalCode,
              country: s.address.country,
            }
          : null,
        productCount: s._count.products,
        createdAt: s.createdAt,
        updatedAt: s.updatedAt,
      };
    }
  } catch {
    // Fallback to sample data
  }

  const sample = SAMPLE_SHOPS.find((s) => s.slug === slug);
  if (!sample) return null;

  return {
    id: sample.id,
    ownerId: "sample-owner",
    name: sample.name,
    slug: sample.slug,
    description: sample.description,
    logo: sample.imageUrl,
    banner: sample.imageUrl,
    contactPhone: sample.phone,
    contactEmail: sample.email,
    status: sample.verified ? ShopStatus.VERIFIED : ShopStatus.PENDING,
    isActive: true,
    address: {
      street: sample.address,
      city: sample.city,
      region: sample.region,
      postalCode: "75000",
      country: "FR",
    },
    productCount: sample.productCount,
    openingHours: sample.openingHours,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export async function getMyShop(userId: string): Promise<ShopDTO | null> {
  try {
    const s = await db.shop.findFirst({
      where: { ownerId: userId },
      include: {
        address: true,
        _count: {
          select: { products: true },
        },
      },
    });

    if (s) {
      return {
        id: s.id,
        ownerId: s.ownerId,
        name: s.name,
        slug: s.slug,
        description: s.description,
        logo: s.logo,
        banner: s.banner,
        contactPhone: s.contactPhone,
        contactEmail: s.contactEmail,
        status: s.status,
        isActive: s.isActive,
        address: s.address
          ? {
              street: s.address.street,
              street2: s.address.street2,
              city: s.address.city,
              region: s.address.region,
              postalCode: s.address.postalCode,
              country: s.address.country,
            }
          : null,
        productCount: s._count.products,
        createdAt: s.createdAt,
        updatedAt: s.updatedAt,
      };
    }
  } catch {
    // Ignore and return null
  }
  return null;
}

