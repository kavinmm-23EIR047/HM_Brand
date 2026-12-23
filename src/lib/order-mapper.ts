import type { ConfirmedOrderData } from "@/components/order-success-view";
import type { CartLine } from "@/components/store";

/**
 * Maps an order exactly as the backend returned it into the success-screen shape.
 * Prices, fees, totals and the GST invoice all come from the server; cart lines are only
 * used for display extras the server does not store (product slug and pack size).
 */
export function mapBackendOrder(d: any, cartLines: CartLine[] = []): ConfirmedOrderData {
  const addr = (() => {
    if (!d?.shippingAddress) return {};
    if (typeof d.shippingAddress === "object") return d.shippingAddress;
    try {
      return JSON.parse(d.shippingAddress);
    } catch {
      return { street: String(d.shippingAddress) };
    }
  })() as Record<string, any>;
  const charges = addr.charges && typeof addr.charges === "object" ? addr.charges : null;
  const created = new Date(d?.createdAt || Date.now());

  return {
    id: d.orderNumber || d.id,
    orderNumber: d.orderNumber || d.id,
    createdAt: created.toISOString(),
    date: created.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
    items: (d.items || []).map((it: any, idx: number) => {
      const cart = cartLines[idx]?.product;
      return {
        product: {
          name: it.productNameSnapshot || it.productName || it.name || cart?.name || "HM Brand product",
          slug: cart?.slug || it.productSlug || "",
          price: Number(it.unitPriceSnapshot ?? it.unitPrice ?? cart?.price ?? 0),
          image: it.imageUrlSnapshot || cart?.image,
          quantity: cart?.quantity || "Standard Pack",
          bundleQuantity: cart?.bundleQuantity,
        },
        qty: Number(it.quantity) || 1,
      };
    }),
    subtotal: Number(d.subtotal) || 0,
    discountAmount: Number(d.discountAmount) || 0,
    couponCode: charges?.couponCode || undefined,
    shippingCost: Number(d.shippingCost) || 0,
    deliveryFee: charges ? Number(charges.deliveryFee) || 0 : Number(d.shippingCost) || 0,
    convenienceFee: charges ? Number(charges.convenienceFee) || 0 : 0,
    total: Number(d.totalAmount) || 0,
    customer: {
      fullName: addr.recipientName || addr.fullName || "",
      phone: d.customerPhone || addr.phone || "",
      email: d.customerEmail || "",
      address: addr.street || addr.address || "",
      city: addr.city || "",
      state: addr.state || "",
      pincode: addr.postalCode || addr.pincode || "",
    },
    status: d.status,
    paymentStatus: d.paymentStatus,
    paymentMethod: d.paymentMethod,
    razorpayPaymentId: d.razorpayPaymentId || undefined,
    razorpayOrderId: d.razorpayOrderId || undefined,
    invoice: d.invoice || null,
  };
}
