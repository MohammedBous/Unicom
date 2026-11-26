import { OrderStatus, PriceType } from "@prisma/client";

export interface OrderItemDTO {
  id: string;
  productId: string | null;
  productName: string;
  productSku?: string | null;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  priceType: PriceType;
}

export interface OrderDeliveryAddressDTO {
  fullName?: string;
  street: string;
  city: string;
  postalCode: string;
  country: string;
  phone?: string;
}

export interface OrderDTO {
  id: string;
  orderNumber: string;
  buyerId: string;
  buyerName?: string | null;
  buyerEmail?: string | null;
  shopId: string;
  shopName: string;
  shopSlug?: string;
  status: OrderStatus;
  subtotal: number;
  tax: number;
  total: number;
  currency: string;
  deliveryAddress?: OrderDeliveryAddressDTO | null;
  customerNotes?: string | null;
  shopNotes?: string | null;
  items: OrderItemDTO[];
  createdAt: Date | string;
  updatedAt: Date | string;
}

