import { z } from "zod";
import { OrderStatus } from "@prisma/client";

export const orderItemInputSchema = z.object({
  productId: z.string().min(1, "Product ID is required"),
  quantity: z
    .number()
    .int("Quantity must be an integer")
    .min(1, "Quantity must be at least 1")
    .max(100, "Quantity cannot exceed 100 units per item"),
});

export const createOrderRequestSchema = z.object({
  items: z
    .array(orderItemInputSchema)
    .min(1, "Your cart must contain at least one item"),
  deliveryAddress: z.object({
    fullName: z.string().trim().min(2, "Full name is required"),
    street: z.string().trim().min(3, "Street address is required"),
    city: z.string().trim().min(2, "City is required"),
    postalCode: z.string().trim().min(3, "Postal code is required"),
    country: z.string().trim().length(2).default("FR"),
    phone: z.string().trim().min(6, "Valid contact phone is required"),
  }),
  customerNotes: z.string().trim().max(500).optional(),
});

export type CreateOrderRequestInput = z.infer<typeof createOrderRequestSchema>;

export const updateOrderStatusSchema = z.object({
  orderId: z.string().min(1, "Order ID is required"),
  status: z.enum([
    OrderStatus.PENDING,
    OrderStatus.ACCEPTED,
    OrderStatus.REJECTED,
    OrderStatus.PROCESSING,
    OrderStatus.READY,
    OrderStatus.COMPLETED,
    OrderStatus.CANCELLED,
  ]),
  shopNotes: z.string().trim().max(500).optional(),
});

export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;

