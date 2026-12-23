"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldCheck, Lock, CreditCard, Truck, Check, ArrowLeft, ArrowRight, Sparkles, MapPin, CheckCircle2, Plus, Home, Phone, Tag, AlertCircle } from "lucide-react";
import { InnerPage } from "@/components/inner-page";
import { useStore, UserAddress } from "@/components/store";
import { SHIPPING_CONFIG } from "@/lib/shipping";
import { isDemo1RsProduct } from "@/lib/products";
import {
  DISTRICTS_WITHIN_250KM_OF_COIMBATORE,
  STATE_OPTIONS,
  getDistrictsForState,
} from "@/lib/india-districts";
import { CheckoutPageSkeleton } from "@/components/loading-skeletons";
import { SacredDiyaSvg } from "@/components/sacred-icons";
import { OrderSuccessView, ConfirmedOrderData } from "@/components/order-success-view";

const ADDRESS_FIELDS = ["fullName", "phone", "email", "address", "city", "pincode"] as const;
type AddressField = (typeof ADDRESS_FIELDS)[number];
type AddressErrors = Partial<Record<AddressField, string>>;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateCheckoutAddress(data: Record<AddressField, string>): AddressErrors {
  const errors: AddressErrors = {};
  if (!data.fullName.trim()) errors.fullName = "Enter your full name.";
  if (data.phone.replace(/\D/g, "").length < 5) errors.phone = "Enter a valid mobile number.";
  if (!EMAIL_REGEX.test(data.email.trim())) errors.email = "Enter a valid email address.";
  if (!data.address.trim()) errors.address = "Enter your street address.";
  if (!data.city.trim()) errors.city = "Enter your city or town.";
  if (!data.pincode.trim()) errors.pincode = "Enter your postal code.";
  return errors;
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") {
      resolve(false);
      return;
    }
    if ((window as any).Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

function UpiBadge() {
  return (
    <div className="inline-flex h-9 items-center justify-center rounded-lg border border-[#EAE1D3] bg-white px-3 shadow-2xs">
      <img src="/payment-logos/upi.svg" alt="UPI" className="h-5 w-auto object-contain" />
    </div>
  );
}

function GPayBadge() {
  return (
    <div className="inline-flex h-9 items-center justify-center rounded-lg border border-[#EAE1D3] bg-white px-2.5 shadow-2xs">
      <img src="/payment-logos/google-pay-mark.svg" alt="Google Pay" className="h-6 w-auto object-contain" />
    </div>
  );
}

function PhonePeBadge() {
  return (
    <div className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-[#EAE1D3] bg-white px-3 shadow-2xs">
      <img src="/payment-logos/phonepe.svg" alt="" aria-hidden="true" className="h-5 w-5 object-contain" />
      <span className="text-[12px] font-bold tracking-tight text-[#5F259F]">PhonePe</span>
    </div>
  );
}

function PaytmBadge() {
  return (
    <div className="inline-flex h-9 items-center justify-center rounded-lg border border-[#EAE1D3] bg-white px-3 shadow-2xs">
      <img src="/payment-logos/paytm.svg" alt="Paytm" className="h-7 w-auto object-contain" />
    </div>
  );
}

function RazorpayBadge() {
  return (
    <div className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-[#EAE1D3] bg-white px-3 shadow-2xs">
      <img src="/payment-logos/razorpay.svg" alt="" aria-hidden="true" className="h-5 w-5 object-contain" />
      <span className="text-[12px] font-bold tracking-tight text-[#0C2451]">Razorpay</span>
    </div>
  );
}

function CardsNetBankingBadge() {
  return (
    <div className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-[#EAE1D3] bg-white px-3 shadow-2xs">
      <CreditCard size={15} className="text-[#9E1830]" />
      <span className="text-[11px] font-sans font-bold text-[#302923]">Cards &amp; online banking</span>
    </div>
  );
}

export default function CheckoutPage() {
  const router = useRouter();
  const {
    lines,
    subtotal,
    totalItems,
    clear,
    user,
    token,
    savedAddresses,
    defaultAddress,
    createAddress,
    appliedCoupon,
    couponDiscount,
    cartCouponCodes,
    applyCoupon,
    removeCoupon,
    isStoreHydrated,
  } = useStore();

  const [checkoutCouponInput, setCheckoutCouponInput] = useState("");
  const [checkoutCouponLoading, setCheckoutCouponLoading] = useState(false);
  const [checkoutCouponError, setCheckoutCouponError] = useState("");

  const CHECKOUT_DRAFT_KEY = "hm_checkout_draft";

  const [completedOrderId, setCompletedOrderId] = useState<string | null>(null);
  const [orderSuccessData, setOrderSuccessData] = useState<ConfirmedOrderData | null>(null);
  const [paymentNotice, setPaymentNotice] = useState<{ type: "error" | "warning" | "info"; message: string } | null>(null);
  const [addressValidationAttempted, setAddressValidationAttempted] = useState(false);
  const addressFieldsRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [verifyingPayment, setVerifyingPayment] = useState<{
    active: boolean;
    paymentId?: string;
    orderId?: string;
  }>({ active: false });
  const [selectedAddressId, setSelectedAddressId] = useState<string | "custom">("default");
  const [saveToAccount, setSaveToAccount] = useState(false);
  const [makeAsDefault, setMakeAsDefault] = useState(false);
  const [draftHydrated, setDraftHydrated] = useState(false);
  const hasSavedDraftRef = useRef(false);
  const checkoutStepRef = useRef<HTMLElement>(null);
  const setCheckoutStepRef = (node: HTMLElement | null) => {
    checkoutStepRef.current = node;
  };
  const hasVisitedStepRef = useRef(false);

  useEffect(() => {
    if (!draftHydrated) return;
    if (!hasVisitedStepRef.current) {
      hasVisitedStepRef.current = true;
      return;
    }

    window.requestAnimationFrame(() => {
      checkoutStepRef.current?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "start",
      });
    });
  }, [draftHydrated, step]);

  // Form State
  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    state: "Tamil Nadu",
    pincode: "",
    deliveryOption: "standard",
    paymentMethod: "online",
  });

  const addressErrors = addressValidationAttempted ? validateCheckoutAddress(formData) : {} as AddressErrors;
  const addressFieldProps = (field: AddressField) => ({
    "aria-invalid": Boolean(addressErrors[field]),
    "aria-describedby": addressErrors[field] ? `checkout-${field}-error` : undefined,
    className: `w-full rounded-lg border p-3 text-xs text-brand-charcoal outline-none transition-all focus:ring-1 ${
      addressErrors[field]
        ? "border-rose-600 bg-rose-50 focus:border-rose-600 focus:ring-rose-600"
        : "border-[#302923]/25 bg-white focus:border-[#302923] focus:ring-[#302923]"
    }`,
  });
  const renderAddressError = (field: AddressField) => addressErrors[field] ? (
    <span id={`checkout-${field}-error`} className="mt-1 block text-xs font-semibold text-rose-700">
      {addressErrors[field]}
    </span>
  ) : null;

  const showAddressErrors = (errors: AddressErrors) => {
    setAddressValidationAttempted(true);
    setStep(1);
    // Vibration is optional and only requested for an invalid user submission.
    try { navigator.vibrate?.([70, 40, 70]); } catch { /* Unsupported browser */ }
    const first = ADDRESS_FIELDS.find((field) => errors[field]);
    if (first) {
      window.requestAnimationFrame(() => {
        const input = addressFieldsRef.current?.querySelector<HTMLElement>(`[name="${first}"]`);
        input?.focus({ preventScroll: true });
        input?.scrollIntoView({ block: "center", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      });
    }
  };

  // Restore confirmed order ONLY when ?orderId= is explicitly in URL;
  // otherwise keep active checkout draft (step + form details) across page refreshes.
  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      const searchParams = new URLSearchParams(window.location.search);
      const urlOrderId = searchParams.get("orderId");

      if (urlOrderId) {
        const storedOrder = localStorage.getItem(`hm_order_${urlOrderId}`);

        if (storedOrder) {
          const parsed = JSON.parse(storedOrder);
          if (parsed && (parsed.id === urlOrderId || parsed.orderNumber === urlOrderId)) {
            setOrderSuccessData(parsed);
            setCompletedOrderId(parsed.orderNumber || parsed.id || urlOrderId);
            setDraftHydrated(true);
            return;
          }
        }

        // Fallback: If URL has orderId, fetch directly from backend API
        const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";
        fetch(`${API_URL}/orders/${encodeURIComponent(urlOrderId)}`, {
          cache: "no-store",
          headers: { "Cache-Control": "no-cache" },
        })
          .then((res) => res.json())
          .then((resData) => {
            if (resData?.success && resData?.data) {
              const d = resData.data;
              const mapped: ConfirmedOrderData = {
                id: d.id,
                orderNumber: d.orderNumber || d.id,
                date: new Date(d.createdAt || Date.now()).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                }),
                items: (d.items || []).map((it: any) => ({
                  product: {
                    name: it.productName || it.name,
                    slug: it.productSlug || it.slug || "",
                    price: it.unitPrice || it.price,
                    image: it.imageUrlSnapshot || it.image,
                    quantity: it.quantitySnapshot || "Standard Pack",
                  },
                  qty: it.quantity,
                })),
                subtotal: d.subtotal,
                discountAmount: d.discountAmount,
                shippingCost: d.shippingCost,
                total: d.totalAmount,
                customer: typeof d.shippingAddress === "string" ? JSON.parse(d.shippingAddress) : d.shippingAddress,
                status: d.status,
                paymentStatus: d.paymentStatus,
                paymentMethod: d.paymentMethod,
                razorpayPaymentId: d.razorpayPaymentId,
                razorpayOrderId: d.razorpayOrderId,
              };
              setOrderSuccessData(mapped);
              setCompletedOrderId(d.orderNumber || d.id);
            }
          })
          .catch((err) => console.warn("Failed to fetch order on reload", err));
        setDraftHydrated(true);
        return;
      }

      // Active checkout (no ?orderId=): wait for user hydration so we only restore the current user's draft
      if (!isStoreHydrated) return;

      // Clear any stale order state and restore current checkout draft
      setOrderSuccessData(null);
      setCompletedOrderId(null);

      const savedDraftRaw = sessionStorage.getItem(CHECKOUT_DRAFT_KEY);
      if (savedDraftRaw) {
        const draft = JSON.parse(savedDraftRaw);
        const draftOwnerId = draft?.userId ? String(draft.userId) : "";
        const currentUserId = user?.id ? String(user.id) : "";

        // Discard drafts that belong to another user or have no owner (prevents stale email/address leakage)
        if (!currentUserId || !draftOwnerId || draftOwnerId !== currentUserId) {
          sessionStorage.removeItem(CHECKOUT_DRAFT_KEY);
          hasSavedDraftRef.current = false;
        } else if (draft && typeof draft === "object") {
          hasSavedDraftRef.current = true;
          if (draft.formData && typeof draft.formData === "object") {
            setFormData((prev) => ({
              ...prev,
              ...draft.formData,
              email: draft.formData.email || user?.email || "",
            }));
          }
          if (typeof draft.step === "number" && draft.step >= 1 && draft.step <= 3) {
            setStep(draft.step);
          }
          if (typeof draft.selectedAddressId === "string") {
            setSelectedAddressId(draft.selectedAddressId);
          }
          if (typeof draft.saveToAccount === "boolean") {
            setSaveToAccount(draft.saveToAccount);
          }
          if (typeof draft.makeAsDefault === "boolean") {
            setMakeAsDefault(draft.makeAsDefault);
          }
        }
      }
    } catch (e) {
      console.warn("Checkout restoration error", e);
    } finally {
      setDraftHydrated(true);
    }
  }, [isStoreHydrated, user?.id, user?.email]);

  // Ensure navigating to /checkout without ?orderId= never stays stuck on a previous order success screen
  useEffect(() => {
    if (typeof window === "undefined") return;
    const hasUrlOrderId = Boolean(new URLSearchParams(window.location.search).get("orderId"));
    if (!hasUrlOrderId && completedOrderId) {
      setCompletedOrderId(null);
      setOrderSuccessData(null);
    }
  }, [lines.length, completedOrderId]);

  // Persist active checkout progress & details so refreshing /checkout keeps the user on the same step with current details
  useEffect(() => {
    if (typeof window === "undefined" || !draftHydrated) return;
    try {
      if (completedOrderId) {
        sessionStorage.removeItem(CHECKOUT_DRAFT_KEY);
        return;
      }
      if (!user?.id) return;
      sessionStorage.setItem(
        CHECKOUT_DRAFT_KEY,
        JSON.stringify({
          userId: user.id,
          step,
          formData,
          selectedAddressId,
          saveToAccount,
          makeAsDefault,
        })
      );
    } catch (e) {
      console.warn("Failed to persist checkout draft", e);
    }
  }, [draftHydrated, completedOrderId, user?.id, step, formData, selectedAddressId, saveToAccount, makeAsDefault]);

  // Automatically pre-fill default address or user profile when available (without overwriting restored draft fields)
  useEffect(() => {
    if (!draftHydrated) return;
    if (defaultAddress) {
      setSelectedAddressId((prev) => (prev === "default" && !hasSavedDraftRef.current ? defaultAddress.id : prev));
      setFormData((prev) => ({
        ...prev,
        fullName: prev.fullName || defaultAddress.recipientName || user?.fullName || "",
        phone: prev.phone || defaultAddress.phone || user?.phone || "",
        email: prev.email || user?.email || "",
        address: prev.address || defaultAddress.street || "",
        city: prev.city || defaultAddress.city || "",
        state: prev.state || defaultAddress.state || "Tamil Nadu",
        pincode: prev.pincode || defaultAddress.postalCode || "",
      }));
    } else if (user) {
      setFormData((prev) => ({
        ...prev,
        fullName: prev.fullName || user.fullName || "",
        phone: prev.phone || user.phone || "",
        email: prev.email || user.email || "",
      }));
    }
  }, [draftHydrated, defaultAddress, user]);

  const handleSelectSavedAddress = (addr: UserAddress) => {
    setAddressValidationAttempted(false);
    setSelectedAddressId(addr.id);
    setFormData((prev) => ({
      ...prev,
      fullName: addr.recipientName,
      phone: addr.phone,
      address: addr.street,
      city: addr.city,
      state: addr.state,
      pincode: addr.postalCode,
    }));
  };

  const handleSelectCustomAddress = () => {
    setSelectedAddressId("custom");
  };

  // Preload Razorpay checkout script
  useEffect(() => {
    loadRazorpayScript();
  }, []);

  // Dynamic calibrated totals: distance-based delivery (₹100 / ₹130 >250 km) + 2.5% convenience fee
  const roundInr = (val: number) => Math.round(val);
  const effectiveDiscount = roundInr(couponDiscount);
  const isDemoOnlyOrder = lines.length > 0 && lines.every((line) => isDemo1RsProduct(line.product));
  const chargeBreakdown = SHIPPING_CONFIG.getBreakdown(subtotal, effectiveDiscount, {
    pincode: formData.pincode,
    city: formData.city,
    state: formData.state,
  }, isDemoOnlyOrder);
  const shippingFee = chargeBreakdown.deliveryFee;
  const convenienceFee = chargeBreakdown.convenienceFee;
  const extraCharges: Array<{ label: string; amount: number }> =
    convenienceFee > 0 ? [{ label: "Convenience Fee (2.5%)", amount: convenienceFee }] : [];
  const extraChargesTotal = roundInr(extraCharges.reduce((sum, c) => sum + c.amount, 0));
  const finalTotal = chargeBreakdown.totalAmount;

  const handleApplyCoupon = async (explicitCode?: string) => {
    const code = explicitCode || checkoutCouponInput;
    if (!code.trim()) return;
    setCheckoutCouponLoading(true);
    setCheckoutCouponError("");
    const res = await applyCoupon(code);
    setCheckoutCouponLoading(false);
    if (!res.success) {
      setCheckoutCouponError(res.message || "Invalid coupon code");
    } else {
      setCheckoutCouponInput("");
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name === "state") {
      setFormData((previous) => ({ ...previous, state: value, city: "" }));
      return;
    }
    setFormData((previous) => ({ ...previous, [name]: value }));
  };

  const stateDistricts = getDistrictsForState(formData.state);

  const handleProceedToDelivery = async () => {
    const cleanName = formData.fullName.trim();
    const cleanPhone = formData.phone.trim();
    const cleanEmail = formData.email.trim();
    const cleanAddress = formData.address.trim();
    const cleanCity = formData.city.trim();
    const cleanPincode = formData.pincode.trim();

    const errors = validateCheckoutAddress(formData);
    if (Object.keys(errors).length) {
      showAddressErrors(errors);
      return;
    }

    setAddressValidationAttempted(false);

    // If user asked to save newly typed address to account
    if (user && saveToAccount && selectedAddressId === "custom") {
      try {
        await createAddress({
          recipientName: cleanName,
          phone: cleanPhone,
          street: cleanAddress,
          city: cleanCity,
          state: formData.state.trim() || "Tamil Nadu",
          postalCode: cleanPincode,
          isDefault: makeAsDefault,
        });
      } catch (err) {
        console.warn("Failed to save address during checkout", err);
      }
    }

    setStep(2);
  };

  const isLoggedIn = Boolean(user && token);

  // Enforce login-only checkout: redirect guests to login and return to /checkout
  useEffect(() => {
    if (isStoreHydrated && !isLoggedIn && !completedOrderId) {
      router.replace("/login?redirect=/checkout");
    }
  }, [isStoreHydrated, isLoggedIn, completedOrderId, router]);

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setPaymentNotice(null);

    if (!user || !token) {
      setPaymentNotice({ type: "error", message: "Please log in to place your order." });
      router.push("/login?redirect=/checkout");
      return;
    }

    if (lines.length === 0) {
      setPaymentNotice({ type: "error", message: "Your cart is empty. Please add an item before placing an order." });
      return;
    }

    const errors = validateCheckoutAddress(formData);
    if (Object.keys(errors).length) {
      showAddressErrors(errors);
      return;
    }

    const cleanEmail = formData.email.trim();
    const cleanPhone = formData.phone.trim();
    setLoading(true);
    let rzpOpened = false;

    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      const isOnline = formData.paymentMethod !== "cod";
      const rawCouponCode = appliedCoupon?.code || (cartCouponCodes.length > 0 ? cartCouponCodes[0] : undefined);
      const couponCodeToSend = rawCouponCode && rawCouponCode.trim() ? rawCouponCode.trim() : undefined;

      const payload = {
        userId: user?.id || undefined,
        customerEmail: cleanEmail,
        customerPhone: cleanPhone,
        shippingAddress: {
          recipientName: formData.fullName.trim(),
          phone: cleanPhone,
          street: formData.address.trim(),
          city: formData.city.trim(),
          state: formData.state.trim() || "Tamil Nadu",
          postalCode: formData.pincode.trim(),
        },
        items: lines.map((l) => ({
          productId: String((l.product as any).id || l.product.slug || "").trim(),
          quantity: Math.max(1, Math.round(Number(l.qty) || 1)),
        })),
        paymentMethod: isOnline ? "RAZORPAY" : "COD",
        ...(couponCodeToSend ? { couponCode: couponCodeToSend } : {}),
        shippingCost: shippingFee,
        extraCharges,
        expectedTotalAmount: finalTotal,
      };

      const res = await fetch(`${API_URL}/orders`, {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });

      const resData = await res.json().catch(() => null);
      if (!res.ok || !resData?.success) {
        const validationDetails =
          Array.isArray(resData?.errors) && resData.errors.length > 0
            ? resData.errors
                .map((er: any) => er?.message || er?.field)
                .filter(Boolean)
                .join(" • ")
            : "";
        const errMessage = validationDetails || resData?.message || "Failed to create order. Please verify your details and try again.";
        console.warn("Order creation rejected:", errMessage, resData);
        setPaymentNotice({
          type: "error",
          message: errMessage,
        });
        return;
      }

      const orderData = resData.data;
      const orderId = orderData?.orderNumber || orderData?.id || `HM-${Date.now()}`;

      // Razorpay Online Payment Flow
      if (isOnline) {
        if (!orderData?.razorpay?.orderId || !orderData?.razorpay?.amount) {
          throw new Error("Payment gateway did not initialize for this order. Please try again.");
        }

        const expectedPaise = Math.round(finalTotal * 100);
        if (Number(orderData.razorpay.amount) !== expectedPaise) {
          throw new Error(
            `Checkout total (₹${finalTotal}) did not match gateway amount (₹${Number(orderData.razorpay.amount) / 100}). Please refresh and try again.`
          );
        }

        const rzpKey = orderData.razorpay.keyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
        if (!rzpKey) {
          throw new Error("Razorpay API key is missing. Please check environment configuration.");
        }

        const loaded = await loadRazorpayScript();
        if (!loaded) {
          throw new Error("We couldn’t open the payment options. Please check your connection and try again.");
        }

        const rzpOptions = {
          key: rzpKey,
          amount: orderData.razorpay.amount,
          currency: orderData.razorpay.currency || "INR",
          name: "HM Agarbattis",
          description: `Order #${orderId}`,
          image: "/images/hm-brand-logo.png",
          order_id: orderData.razorpay.orderId,
          prefill: {
            name: formData.fullName,
            email: formData.email,
            contact: formData.phone,
          },
          theme: {
            color: "#9E1830",
          },
          handler: async function (response: any) {
            setVerifyingPayment({
              active: true,
              paymentId: response?.razorpay_payment_id,
              orderId,
            });
            try {
              const verifyRes = await fetch(`${API_URL}/orders/verify-payment`, {
                method: "POST",
                cache: "no-store",
                headers: {
                  "Content-Type": "application/json",
                  "Cache-Control": "no-cache",
                  ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
                body: JSON.stringify({
                  orderId: orderData.id,
                  razorpayOrderId: response.razorpay_order_id,
                  razorpayPaymentId: response.razorpay_payment_id,
                  razorpaySignature: response.razorpay_signature,
                }),
              });
              const verifyData = await verifyRes.json().catch(() => null);
              if (!verifyRes.ok || !verifyData?.success) {
                throw new Error(verifyData?.message || "Payment verification failed on server.");
              }

              const verifiedOrder = verifyData.data;
              const confirmedRecord: ConfirmedOrderData = {
                id: orderId,
                orderNumber: orderId,
                date: new Date().toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                }),
                items: lines.map((l) => ({
                  product: {
                    name: l.product.name,
                    slug: l.product.slug,
                    price: l.product.price,
                    image: l.product.image,
                    quantity: l.product.quantity,
                    bundleQuantity: l.product.bundleQuantity,
                  },
                  qty: l.qty,
                })),
                subtotal,
                discountAmount: couponDiscount,
                couponCode: appliedCoupon?.code,
                shippingCost: roundInr(shippingFee + extraChargesTotal),
                total: Number(verifiedOrder?.totalAmount ?? orderData?.totalAmount ?? finalTotal),
                customer: {
                  fullName: formData.fullName,
                  phone: formData.phone,
                  email: formData.email,
                  address: formData.address,
                  city: formData.city,
                  state: formData.state,
                  pincode: formData.pincode,
                },
                status: verifiedOrder?.status || "CONFIRMED",
                paymentStatus: verifiedOrder?.paymentStatus || "COMPLETED",
                paymentMethod: "RAZORPAY",
                razorpayPaymentId: response.razorpay_payment_id,
                razorpayOrderId: response.razorpay_order_id,
              };

              try {
                localStorage.setItem(`hm_order_${orderId}`, JSON.stringify(confirmedRecord));
                localStorage.setItem("hm_last_order_id", orderId);
                localStorage.setItem("hm_recent_confirmed_order", JSON.stringify(confirmedRecord));
              } catch (sErr) {
                console.warn("Storage write error", sErr);
              }

              if (typeof window !== "undefined" && window.history) {
                const newUrl = `${window.location.pathname}?orderId=${encodeURIComponent(orderId)}`;
                window.history.replaceState({ orderId }, "", newUrl);
                sessionStorage.setItem("hm_active_order_id", orderId);
              }

              clear();
              sessionStorage.removeItem(CHECKOUT_DRAFT_KEY);
              setOrderSuccessData(confirmedRecord);
              setCompletedOrderId(orderId);
              setPaymentNotice(null);
            } catch (vErr: any) {
              setPaymentNotice({
                type: "error",
                message: `${vErr?.message || "Could not verify payment."} Reference ID: ${response?.razorpay_payment_id || orderId}`,
              });
            } finally {
              setVerifyingPayment({ active: false });
              setLoading(false);
            }
          },
          modal: {
            ondismiss: function () {
              setLoading(false);
              setPaymentNotice({
                type: "warning",
                message: "Payment window was closed. Your items are still saved in your cart so you can complete your order when ready.",
              });
            },
          },
        };

        const rzp = new (window as any).Razorpay(rzpOptions);
        rzp.on("payment.failed", function (failRes: any) {
          setLoading(false);
          const reason = failRes.error?.description || failRes.error?.reason || "Transaction was declined";
          setPaymentNotice({
            type: "error",
            message: `Payment unsuccessful: ${reason}. Your cart items are saved. Please try again with another UPI app or card.`,
          });
        });
        rzp.open();
        rzpOpened = true;
        return;
      }

      // Offline / COD / Fallback Flow
      const orderRecord: ConfirmedOrderData = {
        id: orderId,
        orderNumber: orderId,
        date: new Date().toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        }),
        items: lines.map((l) => ({
          product: {
            name: l.product.name,
            slug: l.product.slug,
            price: l.product.price,
            image: l.product.image,
            quantity: l.product.quantity,
            bundleQuantity: l.product.bundleQuantity,
          },
          qty: l.qty,
        })),
        subtotal,
        discountAmount: couponDiscount,
        couponCode: appliedCoupon?.code,
        shippingCost: roundInr(shippingFee + extraChargesTotal),
        total: orderData?.totalAmount || finalTotal,
        customer: {
          fullName: formData.fullName,
          phone: formData.phone,
          email: formData.email,
          address: formData.address,
          city: formData.city,
          state: formData.state,
          pincode: formData.pincode,
        },
        status: orderData?.status || "CONFIRMED",
        paymentStatus: orderData?.paymentStatus || "PENDING",
        paymentMethod: isOnline ? "RAZORPAY" : "COD",
      };
      localStorage.setItem(`hm_order_${orderId}`, JSON.stringify(orderRecord));
      localStorage.setItem("hm_last_order_id", orderId);
      localStorage.setItem("hm_recent_confirmed_order", JSON.stringify(orderRecord));

              // Update browser URL without full reload so F5 refresh preserves order screen
              if (typeof window !== "undefined" && window.history) {
                const newUrl = `${window.location.pathname}?orderId=${encodeURIComponent(orderId)}`;
                window.history.replaceState({ orderId }, "", newUrl);
                sessionStorage.setItem("hm_active_order_id", orderId);
              }

              clear();
              sessionStorage.removeItem(CHECKOUT_DRAFT_KEY);
              setOrderSuccessData(orderRecord);
      setCompletedOrderId(orderId);
    } catch (err: any) {
      console.warn("Order creation failed:", err?.message || err);
      setPaymentNotice({
        type: "error",
        message: err?.message || "Failed to process order. Please try again.",
      });
    } finally {
      if (!rzpOpened) {
        setLoading(false);
      }
    }
  };

  if (!isStoreHydrated) return <CheckoutPageSkeleton />;

  if (!isLoggedIn && !completedOrderId) {
    return (
      <InnerPage
        eyebrow="SIGN IN REQUIRED"
        title="Please Log In to Checkout"
        subtitle="Only logged-in customers can place an order. Taking you to the sign-in page…"
      >
        <div className="page-container py-16 text-center">
          <div className="mx-auto max-w-md rounded-card border border-brand-border bg-white p-8 shadow-sm">
            <Lock className="mx-auto mb-4 h-8 w-8 text-brand-primary" />
            <p className="text-sm font-medium text-brand-charcoal/80">
              Your cart is saved. Sign in to continue to checkout.
            </p>
            <Link
              href="/login?redirect=/checkout"
              className="btn-primary mt-6 inline-flex min-h-11 items-center gap-2 px-6 text-xs uppercase tracking-wider"
            >
              <span>Go to Login</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </InnerPage>
    );
  }

  return (
    <InnerPage
      eyebrow={completedOrderId ? "ORDER CONFIRMATION" : "SECURE CHECKOUT"}
      title={completedOrderId ? "Order Placed Successfully!" : "Almost There"}
      subtitle={
        completedOrderId
          ? "Thank you! Your order is confirmed and will be packed carefully for direct dispatch from our Coimbatore workshop."
          : "Complete your order with secure payment and direct dispatch from Coimbatore."
      }
    >
      <div className="page-container py-8 sm:py-10">
        {verifyingPayment.active && (
          <div
            role="status"
            aria-live="polite"
            aria-busy="true"
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#1F1A17]/70 p-4 backdrop-blur-xs"
          >
            <div className="w-full max-w-md border-2 border-[#1F1A17] bg-white shadow-2xl">
              <div className="bg-[#9E1830] px-6 py-4 text-center text-white">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#F0C969]">
                  Secure Payment Verification
                </p>
                <h2 className="mt-1 font-display text-xl font-bold">
                  Confirming Your Order…
                </h2>
              </div>

              <div className="px-6 py-7 text-center">
                <div className="relative mx-auto mb-5 flex h-16 w-16 items-center justify-center">
                  <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400/25" />
                  <span className="absolute inset-0 animate-spin rounded-full border-[3px] border-[#EAE1D3] border-t-[#9E1830]" />
                  <ShieldCheck className="relative h-7 w-7 text-[#14532D]" />
                </div>

                <p className="text-sm font-semibold text-[#1F1A17]">
                  Payment received — please don&apos;t worry!
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#6B6259]">
                  We are verifying your transaction live with Razorpay and preparing your order confirmation. Please do not close or refresh this page.
                </p>

                <div className="mt-5 h-1.5 w-full overflow-hidden bg-[#F2EBE0]">
                  <div className="h-full w-2/3 animate-pulse bg-[#9E1830]" />
                </div>

                <div className="mt-5 space-y-2 border border-[#EAE1D3] bg-[#FAF6EE] p-3.5 text-left text-xs">
                  <div className="flex items-center gap-2 font-semibold text-[#14532D]">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>Payment authorized by Razorpay</span>
                  </div>
                  <div className="flex items-center gap-2 font-semibold text-[#9E1830]">
                    <span className="h-2.5 w-2.5 shrink-0 animate-pulse rounded-full bg-[#9E1830]" />
                    <span>Verifying payment &amp; confirming order live…</span>
                  </div>
                  <div className="flex items-center gap-2 text-[#6B6259]">
                    <Lock className="h-3.5 w-3.5 shrink-0" />
                    <span>Opening your invoice &amp; confirmation</span>
                  </div>
                </div>

                {(verifyingPayment.paymentId || verifyingPayment.orderId) && (
                  <div className="mt-4 border border-[#DDD4C4] bg-white px-3 py-2 text-[11px] text-[#6B6259]">
                    {verifyingPayment.orderId && (
                      <div className="truncate">
                        Order: <span className="font-mono font-bold text-[#1F1A17]">{verifyingPayment.orderId}</span>
                      </div>
                    )}
                    {verifyingPayment.paymentId && (
                      <div className="truncate">
                        Payment Ref: <span className="font-mono font-bold text-[#14532D]">{verifyingPayment.paymentId}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
        {completedOrderId ? (
          <OrderSuccessView
            order={
              orderSuccessData || {
                id: completedOrderId,
                orderNumber: completedOrderId,
                date: new Date().toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                }),
                total: finalTotal,
                customer: formData,
                status: "CONFIRMED",
                paymentStatus: "COMPLETED",
              }
            }
          />
        ) : lines.length === 0 ? (
          <div className="empty-state mx-auto max-w-xl">
            <h2 className="font-brand text-xl sm:text-2xl text-brand-heading font-bold">
              Your cart is empty
            </h2>
            <p className="text-sm text-brand-charcoal/70 mt-2">
              Please add at least one item to your cart before checking out.
            </p>
            <Link
              href="/shop"
              className="btn-primary mt-5 inline-block rounded-md px-5 py-2.5 text-[11px] font-bold uppercase tracking-wider"
            >
              Explore Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Left Checkout Steps & Forms */}
            <div className="lg:col-span-7 space-y-8">
              {/* Stepper Header */}
              <div className="relative border-b border-brand-border pb-4">
                <div className="absolute left-[16%] right-[16%] top-4 h-px bg-brand-border" aria-hidden="true">
                  <span
                    className="block h-full bg-brand-primary transition-all duration-300"
                    style={{ width: `${((step - 1) / 2) * 100}%` }}
                  />
                </div>
                <div className="relative grid grid-cols-3">
                {[
                  { n: 1, label: "Address" },
                  { n: 2, label: "Delivery" },
                  { n: 3, label: "Payment" },
                ].map((s) => (
                  <button
                    type="button"
                    key={s.n}
                    onClick={() => s.n < step && setStep(s.n)}
                    disabled={s.n > step}
                    className={`group flex flex-col items-center gap-1 text-center ${s.n < step ? "cursor-pointer" : "cursor-default"}`}
                    aria-current={step === s.n ? "step" : undefined}
                  >
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold shadow-2xs transition ${
                        step >= s.n
                          ? "bg-brand-primary text-white"
                          : "border border-brand-border bg-brand-surface text-brand-slate"
                      }`}
                    >
                      {step > s.n ? <Check size={14} strokeWidth={3} /> : s.n}
                    </span>
                    <span
                      className={`text-[10px] font-bold uppercase tracking-[0.12em] sm:text-xs ${
                        step === s.n ? "text-brand-primary" : "text-brand-slate"
                      }`}
                    >
                      {s.label}
                    </span>
                    <span className="hidden text-[10px] text-brand-slate/70 sm:block">
                      {s.n === 1 ? "Your details" : s.n === 2 ? "Shipping speed" : "Secure payment"}
                    </span>
                  </button>
                ))}
                </div>
              </div>

              {/* Step 1: Address Details */}
              {step === 1 && (
                <form
                  noValidate
                  onSubmit={(event) => { event.preventDefault(); void handleProceedToDelivery(); }}
                  ref={setCheckoutStepRef}
                  className="scroll-mt-24 surface-card space-y-6 p-5 sm:p-8"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-[#302923]/15 pb-3">
                    <div>
                      <h3 className="font-brand text-base sm:text-lg text-brand-heading font-bold uppercase tracking-wider">
                        1. Shipping & Delivery Address
                      </h3>
                      <p className="text-xs text-brand-charcoal/70 mt-0.5">
                        Where should we send your order?
                      </p>
                    </div>
                    {user && (
                      <Link
                        href="/account"
                        className="text-ui-11 font-bold text-[#302923] hover:underline flex items-center gap-1 self-start sm:self-auto"
                      >
                        <MapPin size={12} />
                        Manage Saved Addresses
                      </Link>
                    )}
                  </div>

                  {/* Saved Addresses Quick Selection if user has saved addresses */}
                  {user && savedAddresses.length > 0 && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-brand-brown">
                          Saved Addresses ({savedAddresses.length})
                        </span>
                        {defaultAddress && (
                          <span className="text-ui-11 text-brand-green font-semibold flex items-center gap-1">
                            <CheckCircle2 size={12} /> Default Address Applied
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {savedAddresses.map((addr) => {
                          const isSelected = selectedAddressId === addr.id;
                          return (
                            <button
                              type="button"
                              key={addr.id}
                              onClick={() => handleSelectSavedAddress(addr)}
                              className={`p-3.5 rounded-xl border text-left transition-all relative flex flex-col justify-between ${
                                isSelected
                                  ? "bg-white border-2 border-[#302923] shadow-xs"
                                  : "bg-brand-surface border-[#302923]/20 hover:bg-white"
                              }`}
                            >
                              <div className="space-y-1">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-bold text-xs text-brand-brown line-clamp-1">
                                    {addr.recipientName}
                                  </span>
                                  {addr.isDefault && (
                                    <span className="text-ui-9 bg-[#302923] text-white px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">
                                      Default
                                    </span>
                                  )}
                                </div>
                                <p className="text-ui-11 text-brand-charcoal/80 line-clamp-2 leading-relaxed">
                                  {addr.street}, {addr.city}, {addr.state} - {addr.postalCode}
                                </p>
                                <p className="inline-flex items-center gap-1.5 text-ui-10 text-brand-charcoal/70">
                                  <Phone size={11} className="shrink-0 text-brand-brown" />
                                  <span>{addr.phone}</span>
                                </p>
                              </div>

                              <div className="mt-2 pt-2 border-t border-[#302923]/15 flex items-center justify-between">
                                <span className={`inline-flex items-center gap-1 text-ui-10 font-bold ${isSelected ? "text-[#302923]" : "text-brand-brown/60"}`}>
                                  {isSelected ? (
                                    <>
                                      <Check size={12} strokeWidth={2.5} />
                                      <span>Deliver Here</span>
                                    </>
                                  ) : (
                                    "Deliver to this address"
                                  )}
                                </span>
                              </div>
                            </button>
                          );
                        })}

                        {/* Option to type custom new address */}
                        <button
                          type="button"
                          onClick={handleSelectCustomAddress}
                          className={`p-3.5 rounded-xl border text-left transition-all flex flex-col items-center justify-center gap-1.5 text-center min-h-[100px] ${
                            selectedAddressId === "custom"
                              ? "bg-white border-2 border-[#302923] shadow-xs"
                              : "bg-brand-surface border-dashed border-[#302923]/30 hover:bg-white"
                          }`}
                        >
                          <Plus size={16} className="text-[#302923]" />
                          <span className="text-xs font-bold text-brand-brown">
                            Enter New Address
                          </span>
                          <span className="text-ui-10 text-brand-charcoal/60">
                            Send it to a different address
                          </span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Form fields */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-brand-brown">
                        {selectedAddressId !== "custom" && savedAddresses.length > 0
                          ? "Selected Delivery Address Details"
                          : "Delivery Address Form"}
                      </span>
                      {selectedAddressId !== "custom" && savedAddresses.length > 0 && (
                        <span className="text-ui-11 text-brand-green font-medium">
                          Auto-filled from saved address
                        </span>
                      )}
                    </div>

                    <div ref={addressFieldsRef} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold">
                      <label className="sm:col-span-2">
                        <span className="mb-1 block text-brand-brown">Full Recipient Name *</span>
                        <input
                          required
                          type="text"
                          name="fullName"
                          value={formData.fullName}
                          onChange={handleChange}
                          placeholder="e.g. Anand Sharma"
                          {...addressFieldProps("fullName")}
                        />
                        {renderAddressError("fullName")}
                      </label>

                      <label>
                        <span className="mb-1 block text-brand-brown">Mobile Number *</span>
                        <input
                          required
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          placeholder="+91 98765 43210"
                          {...addressFieldProps("phone")}
                        />
                        {renderAddressError("phone")}
                      </label>

                      <label>
                        <span className="mb-1 block text-brand-brown">Email Address *</span>
                        <input
                          required
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="anand@example.com"
                          {...addressFieldProps("email")}
                        />
                        {renderAddressError("email")}
                      </label>

                      <label className="sm:col-span-2">
                        <span className="mb-1 block text-brand-brown">Street Address & Flat / House No. *</span>
                        <input
                          required
                          type="text"
                          name="address"
                          value={formData.address}
                          onChange={handleChange}
                          placeholder="Apartment, temple street, landmark..."
                          {...addressFieldProps("address")}
                        />
                        {renderAddressError("address")}
                      </label>

                      <label>
                        <span className="mb-1 block text-brand-brown">State *</span>
                        <select
                          name="state"
                          value={formData.state}
                          onChange={handleChange}
                          className="w-full bg-white border border-[#302923]/25 focus:border-[#302923] focus:ring-1 focus:ring-[#302923] rounded-lg p-3 text-xs text-brand-charcoal outline-none transition-all cursor-pointer"
                        >
                          {STATE_OPTIONS.map((st) => (
                            <option key={st} value={st}>
                              {st === "Other" ? "Other State" : st}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label>
                        <span className="mb-1 flex items-center justify-between gap-2 text-brand-brown">
                          <span>District *</span>
                          {formData.city.trim() && (
                            <span
                              className={`text-[10px] font-bold ${
                                chargeBreakdown.isOver250Km ? "text-brand-primary" : "text-brand-green"
                              }`}
                            >
                              Delivery ₹{chargeBreakdown.deliveryFee} ({chargeBreakdown.isOver250Km ? ">250 km" : "≤250 km"})
                            </span>
                          )}
                        </span>
                        {stateDistricts.length > 0 ? (
                          <select
                            required
                            name="city"
                            value={formData.city}
                            onChange={handleChange}
                            {...addressFieldProps("city")}
                          >
                            <option value="">Select District</option>
                            {stateDistricts.map((dist) => {
                              const isNear = DISTRICTS_WITHIN_250KM_OF_COIMBATORE.has(dist.toLowerCase());
                              return (
                                <option key={dist} value={dist}>
                                  {dist} ({isNear ? "₹100" : "₹130"})
                                </option>
                              );
                            })}
                          </select>
                        ) : (
                          <input
                            required
                            type="text"
                            name="city"
                            value={formData.city}
                            onChange={handleChange}
                            placeholder="Enter your district"
                            {...addressFieldProps("city")}
                          />
                        )}
                        {renderAddressError("city")}
                      </label>

                      <label className="sm:col-span-2">
                        <span className="mb-1 block text-brand-brown">Pincode / Postal Code *</span>
                        <input
                          required
                          type="text"
                          name="pincode"
                          value={formData.pincode}
                          onChange={handleChange}
                          placeholder="641028"
                          {...addressFieldProps("pincode")}
                        />
                        {renderAddressError("pincode")}
                      </label>
                    </div>

                    {/* If entering a custom address and user is logged in, offer to save to address book */}
                    {user && selectedAddressId === "custom" && (
                      <div className="bg-white border border-[#302923]/20 rounded-xl p-3.5 space-y-2 mt-2">
                        <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-brand-brown">
                          <input
                            type="checkbox"
                            checked={saveToAccount}
                            onChange={(e) => setSaveToAccount(e.target.checked)}
                            className="accent-[#302923] rounded"
                          />
                          <span>Save this address to my account for next time</span>
                        </label>
                        {saveToAccount && (
                          <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-brand-charcoal/80 ml-5">
                            <input
                              type="checkbox"
                              checked={makeAsDefault}
                              onChange={(e) => setMakeAsDefault(e.target.checked)}
                              className="accent-[#302923] rounded"
                            />
                            <span>Make this my default delivery address</span>
                          </label>
                        )}
                      </div>
                    )}
                  </div>

                  {Object.keys(addressErrors).length > 0 && (
                    <div role="alert" className="p-3.5 rounded-xl border border-rose-300 bg-rose-50 text-rose-900 text-xs flex items-start gap-2.5">
                      <AlertCircle size={16} className="shrink-0 mt-0.5 text-rose-700" />
                      <span className="font-semibold">Please check the highlighted fields to continue.</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="btn-primary mt-3 flex w-full items-center justify-center gap-2 rounded-md py-2.5 text-center text-[11px] font-bold uppercase tracking-wider shadow-sm cursor-pointer sm:mt-4 sm:py-3"
                  >
                    <span>Continue to Delivery Option</span>
                    <ArrowRight size={14} />
                  </button>
                </form>
              )}

              {/* Step 2: Delivery Method */}
              {step === 2 && (
                <div ref={setCheckoutStepRef} className="scroll-mt-24 surface-card space-y-5 p-5 sm:p-8">
                  <h3 className="font-brand text-base sm:text-lg text-brand-heading font-bold uppercase tracking-wider">
                    2. Select Delivery Option
                  </h3>

                  <div className="space-y-3">
                    <label className="flex items-center justify-between p-4 bg-white rounded-xl border-2 border-[#302923] cursor-pointer shadow-xs">
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="deliveryOption"
                          value="standard"
                          checked={formData.deliveryOption === "standard"}
                          onChange={handleChange}
                          className="accent-[#302923]"
                        />
                        <div>
                          <p className="text-xs font-bold text-brand-brown">
                            Standard delivery — {chargeBreakdown.deliveryZoneLabel}
                          </p>
                          <p className="text-ui-11 text-brand-charcoal/60">
                            {isDemoOnlyOrder
                              ? "Demo product order · delivery and convenience fee waived"
                              : `${SHIPPING_CONFIG.deliveryDescription} · ${SHIPPING_CONFIG.deliveryTimeText}`}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-brand-green">
                        {shippingFee === 0 ? "FREE" : `₹${shippingFee}`}
                      </span>
                    </label>
                  </div>

                  <div className="flex gap-3 pt-4">
                    <button
                      onClick={() => setStep(1)}
                      className="btn-outline-earth rounded-md px-4 py-2.5 text-[11px] font-bold uppercase"
                    >
                      Back
                    </button>
                    <button
                      onClick={() => setStep(3)}
                      className="btn-primary flex-1 rounded-md py-2.5 text-center text-[11px] font-bold uppercase flex items-center justify-center gap-2 sm:py-3"
                    >
                      <span>Continue to Payment</span>
                      <ArrowRight size={14} />
                    </button>
                  </div>
                </div>
              )}

              {/* Step 3: Online Payment (No Radio Selection - 100% Secure Online Payment) */}
              {step === 3 && (
                <form ref={setCheckoutStepRef} onSubmit={handleSubmitOrder} className="scroll-mt-24 surface-card space-y-6 p-5 sm:p-8">
                  <div>
                    <span className="font-sans text-[11px] font-bold uppercase tracking-wider text-brand-primary block mb-1">
                      STEP 3 OF 3
                    </span>
                    <h3 className="font-brand text-base sm:text-lg text-brand-heading font-bold uppercase tracking-wider">
                      3. Complete Your Payment
                    </h3>
                    <p className="mt-1 text-xs text-stone-600">
                      Your payment is handled securely. Choose the option that works best for you.
                    </p>
                  </div>

                  {/* Payment Failure / Cancellation In-Page Alert Banner */}
                  {paymentNotice && (
                    <div
                      className={`p-4 rounded-xl border flex items-start gap-3 text-xs shadow-xs transition-all ${
                        paymentNotice.type === "error"
                          ? "bg-rose-50 border-rose-300 text-rose-900"
                          : "bg-amber-50 border-amber-300 text-amber-900"
                      }`}
                    >
                      <AlertCircle size={18} className="shrink-0 mt-0.5 text-rose-700" />
                      <div className="flex-1">
                        <p className="font-bold">
                          {paymentNotice.type === "error" ? "Payment Not Completed" : "Payment Window Closed"}
                        </p>
                        <p className="mt-0.5 text-[11px] leading-relaxed opacity-90">{paymentNotice.message}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPaymentNotice(null)}
                        className="text-stone-500 hover:text-stone-800 text-xs font-bold px-1"
                        aria-label="Dismiss notice"
                      >
                        ✕
                      </button>
                    </div>
                  )}

                  {/* Main Highlight Card (No Radio Buttons / Zero COD) */}
                  <div className="rounded-2xl border-2 border-[#302923] bg-white p-5 sm:p-6 shadow-sm space-y-4">
                    <div className="flex items-start gap-3.5">
                      <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-primary text-white shadow-xs">
                        <ShieldCheck size={22} className="text-white" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="font-sans text-sm sm:text-base font-bold text-[#302923]">
                            Pay online, your way
                          </h4>
                          <span className="inline-flex items-center rounded-btn bg-emerald-100 text-emerald-800 px-2 py-0.5 text-[10px] font-bold">
                            No extra fees
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-stone-600 leading-relaxed">
                          Choose your preferred option on the next screen: UPI, Google Pay, PhonePe, Paytm, cards, or online banking.
                        </p>
                      </div>
                    </div>

                    {/* Supported Payment Logos Badges Strip */}
                    <div className="pt-2 border-t border-[#EAE1D3]">
                      <p className="text-[10px] font-sans font-bold uppercase tracking-wider text-[#4A3F35] mb-2.5">
                        Choose a payment option
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        {[
                          { key: "upi", label: "Pay with UPI", content: <UpiBadge /> },
                          { key: "gpay", label: "Pay with Google Pay", content: <GPayBadge /> },
                          { key: "phonepe", label: "Pay with PhonePe", content: <PhonePeBadge /> },
                          { key: "paytm", label: "Pay with Paytm", content: <PaytmBadge /> },
                          { key: "razorpay", label: "Pay with Razorpay", content: <RazorpayBadge /> },
                          { key: "cards", label: "Pay with Cards & online banking", content: <CardsNetBankingBadge /> },
                        ].map((option) => (
                          <button
                            key={option.key}
                            type="submit"
                            disabled={loading}
                            aria-label={option.label}
                            title={option.label}
                            className="inline-flex cursor-pointer rounded-lg transition hover:-translate-y-0.5 hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-primary/40 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {option.content}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Security Micro Badges */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-3 border-t border-[#EAE1D3]/80 text-[11px] text-stone-600 font-medium">
                      <div className="flex items-center gap-1.5">
                        <Lock size={13} className="text-brand-primary shrink-0" />
                        <span>Your payment is secure</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Sparkles size={13} className="text-brand-primary shrink-0" />
                        <span>We&apos;ll confirm your order right away</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <CheckCircle2 size={13} className="text-emerald-700 shrink-0" />
                        <span>We&apos;re here if you need help</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="btn-outline-earth rounded-md px-4 py-2.5 text-[11px] font-bold uppercase cursor-pointer transition hover:bg-brand-surface-warm"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="btn-primary flex-1 gap-2 py-2.5 text-[11px] uppercase tracking-wider disabled:opacity-50 flex items-center justify-center cursor-pointer shadow-sm transition-all hover:scale-[1.01] active:scale-[0.99] sm:py-3"
                    >
                      {loading ? (
                        <span>Opening payment options...</span>
                      ) : (
                        <>
                          <Lock size={14} /> Continue to payment · ₹{finalTotal}
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Right Order Summary & Reassurance */}
            <div className="lg:col-span-5 space-y-6">
              <aside className="surface-card space-y-4 p-6">
                <h3 className="font-brand text-base text-brand-heading font-bold uppercase tracking-wider border-b border-[#302923]/15 pb-3">
                  Order Summary ({totalItems} items)
                </h3>

                <div className="space-y-3 max-h-72 overflow-y-auto pr-1 divide-y divide-brand-border/50">
                  {lines.map((l) => (
                    <div key={l.product.slug} className="pt-2.5 flex items-center gap-3 text-xs">
                      <div className="relative w-12 h-12 bg-white rounded-lg border border-brand-border overflow-hidden shrink-0 flex items-center justify-center p-0.5">
                        {l.product.image ? (
                          <Image
                            src={l.product.image}
                            alt={l.product.name}
                            fill
                            sizes="48px"
                            className="object-contain"
                          />
                        ) : (
                          <SacredDiyaSvg className="h-7 w-7" />
                        )}
                        <span className="absolute -top-1 -right-1 bg-brand-primary text-white text-ui-9 font-bold h-4 min-w-4 px-1 rounded-full flex items-center justify-center shadow-xs">
                          {l.qty}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="font-bold text-brand-heading block truncate">{l.product.name}</span>
                        <span className="text-ui-11 text-brand-gray">
                          {l.product.quantity}
                          {l.product.bundleQuantity && l.product.bundleQuantity > 1
                            ? ` · ${l.qty * l.product.bundleQuantity} boxes total`
                            : ""}
                        </span>
                      </div>
                      <span className="font-bold text-brand-primary text-sm tabular-nums shrink-0">₹{l.product.price * l.qty}</span>
                    </div>
                  ))}
                </div>

                {/* Coupon Code Section */}
                <div className="pt-3 border-t border-[#302923]/15 space-y-2">
                  {cartCouponCodes.length > 0 && !appliedCoupon && (
                    <div className="rounded-lg bg-[#F5EFE3]/80 p-2.5 border border-dashed border-[#302923]/30 text-xs">
                      <p className="text-ui-11 font-bold text-brand-brown mb-1.5 flex items-center gap-1">
                        <Tag size={12} className="text-[#302923]" /> Available item coupon:
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {cartCouponCodes.map((code) => (
                          <button
                            key={code}
                            type="button"
                            onClick={() => handleApplyCoupon(code)}
                            className="inline-flex items-center gap-1 rounded bg-white px-2 py-1 text-xs font-bold text-[#302923] border border-[#302923]/30 hover:bg-[#302923] hover:text-white transition shadow-xs"
                          >
                            <span>Use &apos;{code}&apos;</span>
                            <span className="text-ui-10 text-brand-green font-extrabold group-hover:text-white">Apply</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {appliedCoupon ? (
                    <div className="flex items-center justify-between rounded-lg bg-brand-positive-soft px-3 py-2 border border-brand-green/40 text-xs">
                      <div className="flex items-center gap-1.5 text-brand-positive-dark">
                        <Tag size={14} className="text-brand-positive-dark" />
                        <span>Coupon <strong>{appliedCoupon.code}</strong> applied (-₹{couponDiscount})</span>
                      </div>
                      <button
                        type="button"
                        onClick={removeCoupon}
                        className="text-ui-11 font-bold text-brand-primary hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={checkoutCouponInput}
                        onChange={(e) => setCheckoutCouponInput(e.target.value)}
                        placeholder="Coupon code (e.g. 1)"
                        className="flex-1 text-xs bg-white border border-brand-border rounded-btn px-3 py-2 text-brand-ink uppercase outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
                      />
                      <button
                        type="button"
                        onClick={() => handleApplyCoupon()}
                        disabled={checkoutCouponLoading}
                        className="btn-secondary px-3.5 py-2 text-xs font-semibold rounded-btn uppercase tracking-wider disabled:opacity-50"
                      >
                        {checkoutCouponLoading ? "..." : "Apply"}
                      </button>
                    </div>
                  )}

                  {checkoutCouponError && (
                    <p className="text-ui-11 font-bold text-brand-primary">{checkoutCouponError}</p>
                  )}
                </div>

                <div className="pt-4 border-t border-[#302923]/15 space-y-2 text-xs font-medium">
                  <div className="flex justify-between">
                    <span className="text-brand-charcoal/70">Subtotal</span>
                    <span className="font-bold text-brand-brown">₹{subtotal}</span>
                  </div>
                  {appliedCoupon && couponDiscount > 0 && (
                    <div className="flex justify-between text-brand-green font-bold">
                      <span className="flex items-center gap-1">
                        <Tag size={12} /> Coupon Discount ({appliedCoupon.code})
                      </span>
                      <span>-₹{couponDiscount}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-brand-charcoal/70">
                      Delivery ({chargeBreakdown.isOver250Km ? ">250 km" : "≤250 km"})
                    </span>
                    <span className="font-bold text-brand-brown">₹{shippingFee}</span>
                  </div>
                  {extraCharges.map((charge) => (
                    <div key={charge.label} className="flex justify-between">
                      <span className="text-brand-charcoal/70">{charge.label}</span>
                      <span className="font-bold text-brand-brown">₹{charge.amount}</span>
                    </div>
                  ))}
                  <div className="flex justify-between items-baseline pt-3 border-t border-[#302923]/15 text-base font-bold">
                    <span className="font-display text-lg text-brand-brown">Total Amount</span>
                    <span className="text-xl text-brand-primary font-bold">₹{finalTotal}</span>
                  </div>
                </div>
              </aside>

              <div className="bg-white p-4 rounded-xl border border-[#302923]/20 text-xs text-brand-brown space-y-2 shadow-2xs">
                <div className="flex items-center gap-2 font-bold text-[#302923]">
                  <ShieldCheck size={16} />
                  <span>Packed with care</span>
                </div>
                <p className="text-ui-11 text-brand-charcoal/70 leading-relaxed font-sans">
                  Every order goes out in a moisture-proof box, straight from our workshop in Peelamedu, Coimbatore.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </InnerPage>
  );
}
