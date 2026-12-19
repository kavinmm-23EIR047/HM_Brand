import { z } from 'zod';

export const createOrderSchema = z.object({
  body: z.object({
    userId: z.string().nullish(),
    customerEmail: z.string().trim().email('Please enter a valid email address'),
    customerPhone: z.string().trim().min(5, 'Please enter a valid phone number'),
    shippingAddress: z.union([
      z.object({
        recipientName: z.string().nullish(),
        phone: z.string().nullish(),
        street: z.string().nullish(),
        city: z.string().nullish(),
        state: z.string().nullish(),
        postalCode: z.string().nullish(),
      }),
      z.string(),
      z.record(z.any()),
    ]),
    items: z.array(z.object({
      productId: z.string().trim().min(1, 'Invalid product ID or slug'),
      quantity: z.number().int().positive('Quantity must be at least 1'),
    })).min(1, 'Cart cannot be empty'),
    paymentMethod: z.string().default('COD'),
    couponCode: z.string().trim().nullish(),
    shippingCost: z.number().min(0).finite().optional(),
    extraCharges: z
      .array(
        z.object({
          label: z.string().min(1).max(80),
          amount: z.number().min(0).finite(),
        })
      )
      .optional(),
    expectedTotalAmount: z.number().min(0).finite().optional(),
  }),
});

export const updateOrderStatusSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'Invalid order ID'),
  }),
  body: z.object({
    status: z.enum(['PENDING', 'CONFIRMED', 'PROCESSING', 'READY_TO_SHIP', 'SHIPPED', 'DISPATCHED', 'DELIVERED', 'RETURNED', 'CANCELLED']),
    paymentStatus: z.enum(['PENDING', 'COMPLETED', 'FAILED', 'REFUNDED']).optional(),
    courierName: z.string().optional(),
    trackingNumber: z.string().optional(),
    courierNote: z.string().optional(),
  }),
});

export const verifyPaymentSchema = z.object({
  body: z.object({
    orderId: z.string().min(1, 'Order ID is required'),
    razorpayOrderId: z.string().min(1, 'Razorpay Order ID is required'),
    razorpayPaymentId: z.string().min(1, 'Razorpay Payment ID is required'),
    razorpaySignature: z.string().min(1, 'Razorpay Signature is required'),
  }),
});


