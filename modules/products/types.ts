import { ProductStatus } from "@prisma/client";

export interface ProductDTO {
  id: string;
  shopId: string;
  shopName: string;
  shopSlug: string;
  name: string;
  slug: string;
  description: string | null;
  sku: string | null;
  category: string;
  retailPrice: number;
  professionalPrice?: number | null; // B2B price: stripped if not authorized!
  stockQuantity: number | null;
  inStock: boolean;
  status: ProductStatus;
  images: string[];
  unit?: string;
  origin?: string;
  createdAt: Date | string;
  updatedAt: Date | string;
}

