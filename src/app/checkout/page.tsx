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
import { MascotDeliveryJourney, type DeliveryJourneyStage } from "@/components/sacred-delivery-animation";
import { mapBackendOrder } from "@/lib/order-mapper";
import { CONTACT_PHONE_DISPLAY, CONTACT_PHONE_TEL } from "@/lib/contact-info";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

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
  const completedOrderIdRef = useRef<string | null>(null);
  completedOrderIdRef.current = completedOrderId;
  const [orderSuccessData, setOrderSuccessData] = useState<ConfirmedOrderData | null>(null);
  const [paymentNotice, setPaymentNotice] = useState<{ type: "error" | "warning" | "info"; message: string } | null>(null);
  const [addressValidationAttempted, setAddressValidationAttempted] = useState(false);
  const addressFieldsRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(1);
  const [journey, setJourney] = useState<{ stage: DeliveryJourneyStage; orderId?: string; paymentId?: string } | null>(null);
  const [pendingVerification, setPendingVerification] = useState<{ orderDbId: string; orderNumber: string; response: any } | null>(null);
  const loading = Boolean(journey);

  /**
   * A payment in progress survives a page reload. Mobile browsers often reload the tab when the
   * customer comes back from GPay/PhonePe, which used to drop them on checkout step 3 with no
   * trace of the payment. We save it here and resume verification on the next load.
   */
  const PAYMENT_INFLIGHT_KEY = "hm_payment_inflight";
  const paymentActiveRef = useRef(false);
  type InflightPayment = { orderDbId: string; orderNumber: string; userId: string; at: number; response?: any; cart: typeof lines };
  const saveInflight = (data: InflightPayment) => {
    paymentActiveRef.current = true;
    try { sessionStorage.setItem(PAYMENT_INFLIGHT_KEY, JSON.stringify(data)); } catch { /* storage blocked */ }
  };
  const clearInflight = () => {
    paymentActiveRef.current = false;
    try { sessionStorage.removeItem(PAYMENT_INFLIGHT_KEY); } catch { /* storage blocked */ }
  };
  const paymentInProgress = Boolean(journey || pendingVerification);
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

  // The success view replaces the checkout form in place, so the browser would keep the
  // scroll position of the Pay button (near the bottom of step 3). Always open it at the top,
  // and repeat once after images/fonts settle so a late layout shift can't push it down.
  useEffect(() => {
    if (!completedOrderId) return;
    const toTop = () => window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    toTop();
    const raf = window.requestAnimationFrame(toTop);
    const late = window.setTimeout(toTop, 350);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(late);
    };
  }, [completedOrderId]);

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
          // Saved copy shows instantly; the live order below always replaces it.
          if (parsed && (parsed.id === urlOrderId || parsed.orderNumber === urlOrderId)) {
            setOrderSuccessData(parsed);
            setCompletedOrderId(parsed.orderNumber || parsed.id || urlOrderId);
          }
        }

        fetch(`${API_URL}/orders/${encodeURIComponent(urlOrderId)}?_ts=${Date.now()}`, {
          cache: "no-store",
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        })
          .then((res) => res.json())
          .then((resData) => {
            if (resData?.success && resData?.data) {
              const mapped = mapBackendOrder(resData.data);
              setOrderSuccessData((prev) => ({
                ...mapped,
                // Keep pack-size details from the saved copy (not stored on the server).
                items: mapped.items?.map((it, i) => ({
                  ...it,
                  product: { ...it.product, ...(prev?.items?.[i]?.product.slug ? { slug: prev.items[i].product.slug, quantity: prev.items[i].product.quantity, bundleQuantity: prev.items[i].product.bundleQuantity } : {}) },
                })),
              }));
              setCompletedOrderId(mapped.orderNumber || mapped.id);
              try {
                localStorage.setItem(`hm_order_${urlOrderId}`, JSON.stringify(mapped));
              } catch {
                /* ignore */
              }
            }
          })
          .catch((err) => console.warn("Failed to fetch live order on reload", err));
        setDraftHydrated(true);
        return;
      }

      // Active checkout (no ?orderId=): wait for user hydration so we only restore the current user's draft
      if (!isStoreHydrated) return;

      // Never reset the page while a payment is running or has just completed
      // (e.g. when the login session refreshes mid-payment).
      if (paymentActiveRef.current || completedOrderIdRef.current) return;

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
    // Never leave the page while a payment is being processed, even if the session blips.
    if (isStoreHydrated && !isLoggedIn && !completedOrderId && !paymentInProgress && !paymentActiveRef.current) {
      router.replace("/login?redirect=/checkout");
    }
  }, [isStoreHydrated, isLoggedIn, completedOrderId, paymentInProgress, router]);

  // Warn before closing or reloading the tab while we are confirming a payment.
  useEffect(() => {
    if (!journey) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [journey]);

  /** Live, never-cached request to our API. Avoids custom cache headers so no extra CORS preflight is needed. */
  const liveFetch = (path: string, init: RequestInit = {}) => {
    const sep = path.includes("?") ? "&" : "?";
    return fetch(`${API_URL}${path}${sep}_ts=${Date.now()}`, {
      ...init,
      cache: "no-store",
      headers: {
        ...(init.body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(init.headers as Record<string, string> | undefined),
      },
    });
  };

  const finishWithOrder = async (backendOrder: any, cartSnapshot: typeof lines) => {
    const record = mapBackendOrder(backendOrder, cartSnapshot);
    const orderId = record.orderNumber || record.id;
    try {
      localStorage.setItem(`hm_order_${orderId}`, JSON.stringify(record));
      localStorage.setItem("hm_last_order_id", orderId);
      localStorage.setItem("hm_recent_confirmed_order", JSON.stringify(record));
      sessionStorage.setItem("hm_active_order_id", orderId);
      sessionStorage.removeItem(CHECKOUT_DRAFT_KEY);
    } catch {
      /* storage full or blocked: the confirmation still shows */
    }
    window.history.replaceState({ orderId }, "", `${window.location.pathname}?orderId=${encodeURIComponent(orderId)}`);

    // Let the truck reach the customer's door before showing the confirmation.
    setJourney((j) => ({ ...(j || {}), stage: "confirmed" }));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    await new Promise((r) => setTimeout(r, reduced ? 300 : 2600));

    clear();
    clearInflight();
    setPendingVerification(null);
    setPaymentNotice(null);
    setOrderSuccessData(record);
    setCompletedOrderId(orderId);
    setJourney(null);
  };

  /**
   * Confirms a Razorpay payment with our server (live, with retries), falling back to the
   * order's live status in case the webhook already confirmed it. Never tells the customer
   * the payment failed once Razorpay has handed us a payment ID.
   */
  const confirmPayment = async (
    pending: { orderDbId: string; orderNumber: string; response: any },
    cartSnapshot: typeof lines
  ) => {
    paymentActiveRef.current = true;
    setPaymentNotice(null);
    setJourney({ stage: "verifying", orderId: pending.orderNumber, paymentId: pending.response?.razorpay_payment_id });

    let verified: any = null;
    let serverRejection: string | null = null;
    // After a reload we may not have Razorpay's reply; then we rely on the order's live status
    // (our Razorpay webhook marks it paid), checked a few times.
    const hasRazorpayReply = Boolean(pending.response?.razorpay_payment_id && pending.response?.razorpay_signature);
    for (let attempt = 1; hasRazorpayReply && attempt <= 4 && !verified && !serverRejection; attempt += 1) {
      try {
        const res = await liveFetch("/orders/verify-payment", {
          method: "POST",
          body: JSON.stringify({
            orderId: pending.orderDbId,
            razorpayOrderId: pending.response.razorpay_order_id,
            razorpayPaymentId: pending.response.razorpay_payment_id,
            razorpaySignature: pending.response.razorpay_signature,
          }),
        });
        const json = await res.json().catch(() => null);
        if (res.ok && json?.success) verified = json.data;
        else if (res.status >= 400 && res.status < 500 && res.status !== 401 && res.status !== 429) {
          serverRejection = json?.message || "We could not verify this payment.";
        }
      } catch {
        /* network drop: retry */
      }
      if (!verified && !serverRejection && attempt < 4) await new Promise((r) => setTimeout(r, 1000 * attempt));
    }

    const statusChecks = hasRazorpayReply ? 1 : 6;
    for (let attempt = 1; !verified && !serverRejection && attempt <= statusChecks; attempt += 1) {
      try {
        const res = await liveFetch(`/orders/${encodeURIComponent(pending.orderDbId)}`);
        const json = await res.json().catch(() => null);
        if (res.ok && String(json?.data?.paymentStatus || "").toUpperCase() === "COMPLETED") verified = json.data;
      } catch {
        /* fall through */
      }
      if (!verified && attempt < statusChecks) await new Promise((r) => setTimeout(r, 2500));
    }

    if (verified) {
      await finishWithOrder(verified, cartSnapshot);
      return;
    }

    setJourney(null);
    if (serverRejection) clearInflight();
    if (!hasRazorpayReply) {
      // Resumed after a reload and the payment isn't marked paid yet. Don't lock the customer out:
      // if they never finished paying, a normal reload brings back checkout.
      clearInflight();
      setPendingVerification(pending);
      setPaymentNotice({
        type: "warning",
        message: `We haven't received a completed payment for order ${pending.orderNumber} yet. If money left your account, it confirms automatically in a few minutes, so please don't pay again. Tap "Check payment status", or see it in Account & Orders. If you didn't finish paying, reload this page to try again.`,
      });
      return;
    }
    setPendingVerification(pending);
    setPaymentNotice({
      type: serverRejection ? "error" : "warning",
      message: serverRejection
        ? `${serverRejection} If money left your account, Razorpay refunds it automatically. Payment ref: ${pending.response?.razorpay_payment_id}`
        : `Your payment went through, but we couldn't reach our server to confirm it yet. Please don't pay again. Tap "Check payment status" in a moment. Payment ref: ${pending.response?.razorpay_payment_id}`,
    });
  };

  // Resume a payment that was in progress when the page reloaded (e.g. returning from a UPI app).
  const resumedRef = useRef(false);
  useEffect(() => {
    if (!isStoreHydrated || resumedRef.current) return;
    resumedRef.current = true;
    if (new URLSearchParams(window.location.search).get("orderId")) return;
    let saved: InflightPayment | null = null;
    try { saved = JSON.parse(sessionStorage.getItem(PAYMENT_INFLIGHT_KEY) || "null"); } catch { saved = null; }
    if (!saved?.orderDbId) return;
    const fresh = Date.now() - Number(saved.at || 0) < 30 * 60 * 1000;
    const sameUser = !user?.id || String(user.id) === String(saved.userId);
    if (!fresh || !sameUser) {
      clearInflight();
      return;
    }
    void confirmPayment(
      { orderDbId: saved.orderDbId, orderNumber: saved.orderNumber, response: saved.response ?? null },
      saved.cart?.length ? saved.cart : lines
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isStoreHydrated]);

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (journey) return;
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

    const cartSnapshot = [...lines];
    const cleanPhone = formData.phone.trim();
    const isOnline = formData.paymentMethod !== "cod";
    const rawCouponCode = appliedCoupon?.code || (cartCouponCodes.length > 0 ? cartCouponCodes[0] : undefined);
    const couponCodeToSend = rawCouponCode && rawCouponCode.trim() ? rawCouponCode.trim() : undefined;

    setJourney({ stage: "preparing" });
    try {
      const res = await liveFetch("/orders", {
        method: "POST",
        body: JSON.stringify({
          userId: user.id,
          customerEmail: formData.email.trim(),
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
        }),
      });
      const resData = await res.json().catch(() => null);
      if (!res.ok || !resData?.success) {
        const details = Array.isArray(resData?.errors)
          ? resData.errors.map((er: any) => er?.message || er?.field).filter(Boolean).join(" • ")
          : "";
        throw new Error(details || resData?.message || "We couldn't create your order. Please check your details and try again.");
      }

      const orderData = resData.data;
      if (!isOnline) {
        await finishWithOrder(orderData, cartSnapshot);
        return;
      }

      if (!orderData?.razorpay?.orderId || !orderData?.razorpay?.amount) {
        throw new Error("The payment gateway didn't start for this order. Please try again.");
      }
      if (Number(orderData.razorpay.amount) !== Math.round(Number(orderData.totalAmount) * 100)) {
        throw new Error("The payable amount changed. Please refresh the page and try again.");
      }
      const rzpKey = orderData.razorpay.keyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
      if (!rzpKey) throw new Error("Online payment is not configured. Please contact us.");
      if (!(await loadRazorpayScript())) {
        throw new Error("We couldn't open the payment options. Please check your connection and try again.");
      }

      const orderNumber = orderData.orderNumber || orderData.id;
      const rzp = new (window as any).Razorpay({
        key: rzpKey,
        amount: orderData.razorpay.amount,
        currency: orderData.razorpay.currency || "INR",
        name: "HM Brand",
        description: `Order ${orderNumber}`,
        image: `${window.location.origin}/images/email/hm-logo-240.png`,
        order_id: orderData.razorpay.orderId,
        prefill: { name: formData.fullName, email: formData.email, contact: formData.phone },
        notes: { orderNumber },
        theme: { color: "#9E1830" },
        retry: { enabled: true, max_count: 3 },
        handler: (response: any) => {
          saveInflight({ orderDbId: orderData.id, orderNumber, userId: String(user.id), at: Date.now(), response, cart: cartSnapshot });
          void confirmPayment({ orderDbId: orderData.id, orderNumber, response }, cartSnapshot);
        },
        modal: {
          ondismiss: () => {
            // Closed without paying (a successful payment goes to `handler`, never here).
            if (!pendingVerification) clearInflight();
            setJourney((j) => (j?.stage === "verifying" ? j : null));
            setPaymentNotice((n) =>
              n || {
                type: "info",
                message: "You closed the payment window. Nothing was charged, and your cart is saved. Continue whenever you're ready.",
              }
            );
          },
        },
      });
      rzp.on("payment.failed", (failRes: any) => {
        const reason = failRes?.error?.description || failRes?.error?.reason || "The transaction was declined";
        setPaymentNotice({
          type: "error",
          message: `${reason}. No money was taken. Please try again, or choose another UPI app or card.`,
        });
      });
      // Remember the payment before handing over to Razorpay, so a reload can resume it.
      saveInflight({ orderDbId: orderData.id, orderNumber, userId: String(user.id), at: Date.now(), cart: cartSnapshot });
      // Hide the scene while Razorpay's own window is on screen.
      setJourney(null);
      rzp.open();
    } catch (err: any) {
      clearInflight();
      setJourney(null);
      setPaymentNotice({ type: "error", message: err?.message || "Something went wrong. Please try again." });
    }
  };

  if (!isStoreHydrated && !paymentInProgress) return <CheckoutPageSkeleton />;

  if (!isLoggedIn && !completedOrderId && !paymentInProgress) {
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
      <div className="page-container py-8 max-lg:pb-40 sm:py-10">
        {journey && (
          <div
            role="status"
            aria-live="polite"
            aria-busy={journey.stage !== "confirmed"}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#1F1A17]/75 p-4 backdrop-blur-xs"
          >
            <div className="w-full max-w-lg overflow-hidden border-2 border-[#1F1A17] bg-white shadow-2xl">
              <div className="bg-[#9E1830] px-5 py-3.5 text-center text-white">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#F0C969]">
                  {journey.stage === "preparing" ? "Step 1 of 3 · Reserving your order" : journey.stage === "confirmed" ? "All done" : "Step 3 of 3 · Live confirmation"}
                </p>
                <h2 className="mt-0.5 font-display text-lg font-bold sm:text-xl">
                  {journey.stage === "preparing"
                    ? "Getting your parcel ready…"
                    : journey.stage === "confirmed"
                      ? "Order confirmed!"
                      : "Confirming your payment…"}
                </h2>
              </div>

              <MascotDeliveryJourney stage={journey.stage} />

              <div className="space-y-2 px-5 py-4 text-center">
                <p className="text-xs leading-relaxed text-[#6B6259]">
                  {journey.stage === "preparing"
                    ? "Checking stock and the final price with our server. The secure payment window opens next."
                    : journey.stage === "confirmed"
                      ? "Opening your order confirmation and GST invoice."
                      : "Please keep this page open. We check every payment live with Razorpay, never from a saved copy."}
                </p>
                {(journey.orderId || journey.paymentId) && (
                  <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 border border-[#EAE1D3] bg-[#FAF6EE] px-3 py-2 text-[11px] text-[#6B6259]">
                    {journey.orderId && (
                      <span>
                        Order <span className="font-mono font-bold text-[#1F1A17]">{journey.orderId}</span>
                      </span>
                    )}
                    {journey.paymentId && (
                      <span>
                        Payment <span className="font-mono font-bold text-[#14532D]">{journey.paymentId}</span>
                      </span>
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
            <div className="lg:col-span-7 space-y-8 lg:flex lg:flex-col">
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
                  id="checkout-address-form"
                  noValidate
                  onSubmit={(event) => { event.preventDefault(); void handleProceedToDelivery(); }}
                  ref={setCheckoutStepRef}
                  className="scroll-mt-4 surface-card lg:flex-1 space-y-6 p-5 sm:p-8"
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
                <div ref={setCheckoutStepRef} className="scroll-mt-4 surface-card lg:flex-1 space-y-5 p-5 sm:p-8">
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
                <form id="checkout-pay-form" ref={setCheckoutStepRef} onSubmit={handleSubmitOrder} className="scroll-mt-4 surface-card lg:flex-1 space-y-6 p-5 sm:p-8">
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
                      role={paymentNotice.type === "error" ? "alert" : "status"}
                      className={`flex items-start gap-3 rounded-xl border p-4 text-xs shadow-xs ${
                        paymentNotice.type === "error"
                          ? "border-rose-300 bg-rose-50 text-rose-900"
                          : paymentNotice.type === "warning"
                            ? "border-amber-300 bg-amber-50 text-amber-900"
                            : "border-[#DDD4C4] bg-[#FAF6EE] text-[#302923]"
                      }`}
                    >
                      <AlertCircle
                        size={18}
                        className={`mt-0.5 shrink-0 ${paymentNotice.type === "error" ? "text-rose-700" : paymentNotice.type === "warning" ? "text-amber-700" : "text-[#6B6259]"}`}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-bold">
                          {pendingVerification
                            ? paymentNotice.type === "error" ? "We couldn't confirm this payment" : "Payment received, confirming your order"
                            : paymentNotice.type === "error" ? "Payment didn't go through" : "Payment not started"}
                        </p>
                        <p className="mt-0.5 break-words text-[11px] leading-relaxed opacity-90">{paymentNotice.message}</p>
                        {pendingVerification && (
                          <div className="mt-3 flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => void confirmPayment(pendingVerification, lines)}
                              className="inline-flex items-center gap-1.5 bg-[#9E1830] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#7A1224]"
                            >
                              <CheckCircle2 size={13} /> Check payment status
                            </button>
                            <a
                              href="tel:+916382177441"
                              className="inline-flex items-center gap-1.5 border border-current px-3 py-1.5 text-[11px] font-bold"
                            >
                              <Phone size={13} /> Call us: +91 63821 77441
                            </a>
                          </div>
                        )}
                      </div>
                      {!pendingVerification && (
                        <button
                          type="button"
                          onClick={() => setPaymentNotice(null)}
                          className="px-1 text-xs font-bold text-stone-500 hover:text-stone-800"
                          aria-label="Dismiss notice"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  )}

                  {/* Delivering to */}
                  <div className="flex items-start justify-between gap-3 rounded-xl border border-[#EAE1D3] bg-[#FAF6EE] p-4 text-xs">
                    <div className="flex min-w-0 items-start gap-2.5">
                      <MapPin size={16} className="mt-0.5 shrink-0 text-brand-primary" />
                      <div className="min-w-0">
                        <p className="font-bold text-[#302923]">Delivering to {formData.fullName || "you"}</p>
                        <p className="mt-0.5 truncate text-stone-600">
                          {[formData.address, formData.city, formData.state, formData.pincode].filter(Boolean).join(", ")}
                        </p>
                        <p className="text-stone-600">{formData.phone} · {formData.email}</p>
                      </div>
                    </div>
                    <button type="button" onClick={() => setStep(1)} className="shrink-0 text-[11px] font-bold text-brand-primary hover:underline">
                      Change
                    </button>
                  </div>

                  {/* Payment card */}
                  <div className="space-y-4 rounded-2xl border-2 border-[#302923] bg-white p-5 shadow-sm sm:p-6">
                    <div className="flex items-start gap-3.5">
                      <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-primary text-white shadow-xs">
                        <ShieldCheck size={22} className="text-white" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="font-sans text-sm font-bold text-[#302923] sm:text-base">Pay securely online</h4>
                        <p className="mt-1 text-xs leading-relaxed text-stone-600">
                          Pick UPI, Google Pay, PhonePe, Paytm, a card or net banking in the Razorpay window that opens next.
                        </p>
                      </div>
                    </div>

                    <div className="border-t border-[#EAE1D3] pt-3">
                      <p className="mb-2.5 text-[10px] font-bold uppercase tracking-wider text-[#4A3F35]">We accept</p>
                      <div className="flex flex-wrap items-center gap-2" aria-label="Accepted payment methods">
                        <UpiBadge />
                        <GPayBadge />
                        <PhonePeBadge />
                        <PaytmBadge />
                        <CardsNetBankingBadge />
                        <RazorpayBadge />
                      </div>
                    </div>

                    {/* What you pay: same numbers the server will charge */}
                    <dl className="space-y-1.5 border-t border-[#EAE1D3] pt-3 text-xs">
                      <div className="flex justify-between text-stone-600">
                        <dt>Items ({totalItems})</dt>
                        <dd className="tabular-nums">₹{subtotal}</dd>
                      </div>
                      {effectiveDiscount > 0 && (
                        <div className="flex justify-between font-semibold text-brand-green">
                          <dt>Coupon discount{appliedCoupon ? ` (${appliedCoupon.code})` : ""}</dt>
                          <dd className="tabular-nums">-₹{effectiveDiscount}</dd>
                        </div>
                      )}
                      <div className="flex justify-between text-stone-600">
                        <dt>Delivery ({chargeBreakdown.isOver250Km ? "above 250 km" : "within 250 km"})</dt>
                        <dd className="tabular-nums">{shippingFee > 0 ? `₹${shippingFee}` : "FREE"}</dd>
                      </div>
                      {convenienceFee > 0 && (
                        <div className="flex justify-between text-stone-600">
                          <dt>Convenience fee ({SHIPPING_CONFIG.convenienceFeePercentLabel})</dt>
                          <dd className="tabular-nums">₹{convenienceFee}</dd>
                        </div>
                      )}
                      <div className="flex items-baseline justify-between border-t border-[#EAE1D3] pt-2 text-sm font-bold text-[#302923]">
                        <dt>You pay</dt>
                        <dd className="text-lg text-brand-primary tabular-nums">₹{finalTotal}</dd>
                      </div>
                      <p className="text-[10.5px] text-stone-500">Prices include GST. Your GST invoice is emailed and ready to download after payment.</p>
                    </dl>

                    <div className="grid grid-cols-1 gap-2.5 border-t border-[#EAE1D3]/80 pt-3 text-[11px] font-medium text-stone-600 sm:grid-cols-3">
                      <div className="flex items-center gap-1.5">
                        <Lock size={13} className="shrink-0 text-brand-primary" />
                        <span>Secured by Razorpay</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Sparkles size={13} className="shrink-0 text-brand-primary" />
                        <span>Confirmed live, instantly</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Truck size={13} className="shrink-0 text-emerald-700" />
                        <span>{SHIPPING_CONFIG.deliveryTimeText} from Coimbatore</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="btn-outline-earth cursor-pointer rounded-md px-4 py-2.5 text-[11px] font-bold uppercase transition hover:bg-brand-surface-warm"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      disabled={loading || Boolean(pendingVerification)}
                      title={pendingVerification ? "Your payment is already received. Use Check payment status above." : undefined}
                      className="btn-primary flex flex-1 cursor-pointer items-center justify-center gap-2 py-2.5 text-[11px] uppercase tracking-wider shadow-sm transition-all hover:scale-[1.01] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 sm:py-3"
                    >
                      {loading ? (
                        <span>Opening secure payment…</span>
                      ) : pendingVerification ? (
                        <span>Payment received · confirming</span>
                      ) : (
                        <>
                          <Lock size={14} /> Pay ₹{finalTotal} securely
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}

              {/* Phones: sticky step bar (Flipkart / Amazon style). The left side says which step
                  you're on; the button runs the same action as the step's own button, so missing
                  fields are highlighted in red with a vibration exactly as before. */}
              <div className="fixed inset-x-3 z-[44] rounded-2xl border border-brand-border bg-white/95 px-3.5 py-2.5 shadow-[0_10px_30px_rgba(31,26,23,0.18)] backdrop-blur-md lg:hidden" style={{ bottom: "calc(5.1rem + env(safe-area-inset-bottom))" }}>
                <div className="mx-auto flex max-w-xl items-center gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-brand-primary">Step {step} of 3</p>
                    <p className="truncate text-sm font-bold text-brand-heading">
                      {step === 1 ? "Delivery address" : step === 2 ? "Delivery option" : "Review & pay"}
                    </p>
                    <p className="text-[11px] text-brand-slate">
                      Total <span className="font-bold text-brand-heading">₹{finalTotal}</span> · incl. all charges
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={step === 3 && (loading || Boolean(pendingVerification))}
                    onClick={() => {
                      if (step === 1) (document.getElementById("checkout-address-form") as HTMLFormElement | null)?.requestSubmit();
                      else if (step === 2) setStep(3);
                      else (document.getElementById("checkout-pay-form") as HTMLFormElement | null)?.requestSubmit();
                    }}
                    className="btn-primary inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-lg px-5 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {step === 3 ? (
                      loading ? <span>Opening…</span> : pendingVerification ? <span>Confirming…</span> : <><Lock size={15} /><span>Pay ₹{finalTotal}</span></>
                    ) : (
                      <><span>Continue</span><ArrowRight size={16} /></>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Right Order Summary & Reassurance */}
            <div className="lg:col-span-5 space-y-6 lg:flex lg:flex-col">
              <aside className="surface-card space-y-4 p-6 lg:flex lg:flex-1 lg:flex-col">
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

                {/* Fills the stretched card on desktop: delivery promise + reassurance, pinned to the bottom */}
                <div className="hidden space-y-4 pt-2 lg:mt-auto lg:block">
                  <div className="overflow-hidden rounded-xl bg-gradient-to-b from-[#FBE3BD] to-[#FFF8EC] px-4 pt-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-brand-primary">HM Sacred Express</p>
                    <p className="mt-0.5 text-sm font-semibold text-brand-heading">
                      Packed in Coimbatore, at your door in {SHIPPING_CONFIG.deliveryTimeText.replace(/^Delivery in\s*/i, "")}
                    </p>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/images/delivery/hm-truck.webp" alt="HM Brand Sacred Express delivery truck" width={760} height={314} loading="lazy" className="mx-auto mt-3 block h-auto w-[88%]" />
                  </div>
                  <ul className="grid grid-cols-1 gap-2.5 text-xs text-brand-charcoal/80">
                    <li className="flex items-start gap-2.5">
                      <Lock size={15} className="mt-0.5 shrink-0 text-brand-green" />
                      <span><strong className="text-brand-heading">Secure payment</strong> by Razorpay: UPI, cards, net banking and wallets</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <ShieldCheck size={15} className="mt-0.5 shrink-0 text-brand-green" />
                      <span><strong className="text-brand-heading">GST tax invoice</strong> emailed and ready to download after payment</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Phone size={15} className="mt-0.5 shrink-0 text-brand-green" />
                      <span>
                        <strong className="text-brand-heading">Need help?</strong> Call{" "}
                        <a href={`tel:${CONTACT_PHONE_TEL}`} className="font-semibold text-brand-primary hover:underline">{CONTACT_PHONE_DISPLAY}</a>
                      </span>
                    </li>
                  </ul>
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
