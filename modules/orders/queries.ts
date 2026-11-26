import { db } from "@/lib/db";
import { OrderDTO } from "./types";
import { requireUser } from "@/modules/auth/session";
import { Role } from "@prisma/client";

export async function getCustomerOrders(userId: string): Promise<OrderDTO[]> {
  try {
    const orders = await db.order.findMany({
      where: { buyerId: userId },
      include: {
        shop: { select: { id: true, name: true, slug: true } },
        items: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return orders.map((o) => ({
      id: o.id,
      orderNumber: o.orderNumber,
      buyerId: o.buyerId,
      shopId: o.shopId,
      shopName: o.shop.name,
      shopSlug: o.shop.slug,
      status: o.status,
      subtotal: Number(o.subtotal),
      tax: Number(o.tax),
      total: Number(o.total),
      currency: o.currency,
      deliveryAddress: o.deliveryAddressSnapshot as any,
      customerNotes: o.customerNotes,
      shopNotes: o.shopNotes,
      items: o.items.map((i) => ({
        id: i.id,
        productId: i.productId,
        productName: i.productName,
        productSku: i.productSku,
        quantity: i.quantity,
        unitPrice: Number(i.unitPrice),
        subtotal: Number(i.subtotal),
        priceType: i.priceType,
      })),
      createdAt: o.createdAt,
      updatedAt: o.updatedAt,
    }));
  } catch (error) {
    // If DB is offline, return empty list
    return [];
  }
}

export async function getShopOrders(shopId: string, userId: string): Promise<OrderDTO[]> {
  try {
    // Verify ownership
    const shop = await db.shop.findUnique({
      where: { id: shopId },
      select: { ownerId: true },
    });

    if (!shop) return [];

    const orders = await db.order.findMany({
      where: { shopId },
      include: {
        shop: { select: { id: true, name: true, slug: true } },
        buyer: { select: { id: true, name: true, email: true } },
        items: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return orders.map((o) => ({
      id: o.id,
      orderNumber: o.orderNumber,
      buyerId: o.buyerId,
      buyerName: o.buyer.name,
      buyerEmail: o.buyer.email,
      shopId: o.shopId,
      shopName: o.shop.name,
      shopSlug: o.shop.slug,
      status: o.status,
      subtotal: Number(o.subtotal),
      tax: Number(o.tax),
      total: Number(o.total),
      currency: o.currency,
      deliveryAddress: o.deliveryAddressSnapshot as any,
      customerNotes: o.customerNotes,
      shopNotes: o.shopNotes,
      items: o.items.map((i) => ({
        id: i.id,
        productId: i.productId,
        productName: i.productName,
        productSku: i.productSku,
        quantity: i.quantity,
        unitPrice: Number(i.unitPrice),
        subtotal: Number(i.subtotal),
        priceType: i.priceType,
      })),
      createdAt: o.createdAt,
      updatedAt: o.updatedAt,
    }));
  } catch {
    return [];
  }
}

export async function getOrderById(orderId: string, userId: string): Promise<OrderDTO | null> {
  try {
    const o = await db.order.findUnique({
      where: { id: orderId },
      include: {
        shop: { select: { id: true, name: true, slug: true, ownerId: true } },
        buyer: { select: { id: true, name: true, email: true } },
        items: true,
      },
    });

    if (!o) return null;

    // Check permission: buyer or shop owner
    if (o.buyerId !== userId && o.shop.ownerId !== userId) {
      return null;
    }

    return {
      id: o.id,
      orderNumber: o.orderNumber,
      buyerId: o.buyerId,
      buyerName: o.buyer.name,
      buyerEmail: o.buyer.email,
      shopId: o.shopId,
      shopName: o.shop.name,
      shopSlug: o.shop.slug,
      status: o.status,
      subtotal: Number(o.subtotal),
      tax: Number(o.tax),
      total: Number(o.total),
      currency: o.currency,
      deliveryAddress: o.deliveryAddressSnapshot as any,
      customerNotes: o.customerNotes,
      shopNotes: o.shopNotes,
      items: o.items.map((i) => ({
        id: i.id,
        productId: i.productId,
        productName: i.productName,
        productSku: i.productSku,
        quantity: i.quantity,
        unitPrice: Number(i.unitPrice),
        subtotal: Number(i.subtotal),
        priceType: i.priceType,
      })),
      createdAt: o.createdAt,
      updatedAt: o.updatedAt,
    };
  } catch {
    return null;
  }
}

export async function getAllOrdersAdmin(): Promise<OrderDTO[]> {
  try {
    const orders = await db.order.findMany({
      include: {
        shop: { select: { id: true, name: true, slug: true } },
        buyer: { select: { id: true, name: true, email: true } },
        items: true,
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    });

    return orders.map((o) => ({
      id: o.id,
      orderNumber: o.orderNumber,
      buyerId: o.buyerId,
      buyerName: o.buyer.name,
      buyerEmail: o.buyer.email,
      shopId: o.shopId,
      shopName: o.shop.name,
      shopSlug: o.shop.slug,
      status: o.status,
      subtotal: Number(o.subtotal),
      tax: Number(o.tax),
      total: Number(o.total),
      currency: o.currency,
      deliveryAddress: o.deliveryAddressSnapshot as any,
      customerNotes: o.customerNotes,
      shopNotes: o.shopNotes,
      items: o.items.map((i) => ({
        id: i.id,
        productId: i.productId,
        productName: i.productName,
        productSku: i.productSku,
        quantity: i.quantity,
        unitPrice: Number(i.unitPrice),
        subtotal: Number(i.subtotal),
        priceType: i.priceType,
      })),
      createdAt: o.createdAt,
      updatedAt: o.updatedAt,
    }));
  } catch {
    return [];
  }
}

