import { ShopStatus } from "@prisma/client";

export interface ShopAddressDTO {
  street: string;
  street2?: string | null;
  city: string;
  region?: string | null;
  postalCode: string;
  country: string;
}

export interface ShopDTO {
  id: string;
  ownerId: string;
  name: string;
  slug: string;
  description: string | null;
  logo: string | null;
  banner: string | null;
  contactPhone: string;
  contactEmail: string | null;
  status: ShopStatus;
  isActive: boolean;
  address?: ShopAddressDTO | null;
  productCount?: number;
  openingHours?: string;
  createdAt: Date | string;
  updatedAt: Date | string;
}

