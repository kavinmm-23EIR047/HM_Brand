"use client";

import React, { createContext, useContext, useState, useEffect, useMemo, useRef } from "react";
import type { Product } from "@/lib/products";
import { mapDbProductToProduct } from "@/lib/products";

export interface CartLine {
  product: Product;
  qty: number;
}

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  role: "CUSTOMER" | "ADMIN";
}

export interface UserAddress {
  id: string;
  userId: string;
  recipientName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  isDefault: boolean;
  createdAt?: string;
}

interface StoreContextType {
  lines: CartLine[];
  add: (product: Product, qty?: number) => void;
  remove: (slug: string) => void;
  setQty: (slug: string, qty: number) => void;
  clear: () => void;
  subtotal: number;
  totalItems: number;
  
  // Wishlist
  wishlist: string[];
  toggleWishlist: (slug: string) => void;
  isInWishlist: (slug: string) => boolean;
  refreshWishlist: () => Promise<void>;

  // Dynamic Database States
  dbProducts: Product[];
  hasLoadedProducts: boolean;
  catalogHasNextPage: boolean;
  dbCategories: any[];
  dbBanners: any[];
  isBannersLoading: boolean;
  isInitialDataLoading: boolean;
  isStoreHydrated: boolean;
  refreshDbData: () => Promise<void>;

  // Modals & Drawers
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;

  // Authentication State & Profile Management
  user: UserProfile | null;
  token: string | null;
  loginUser: (email: string, password: string) => Promise<{ success: boolean; message?: string; role?: UserProfile["role"] }>;
  loginWithGoogle: (credential: string) => Promise<{ success: boolean; message?: string; role?: UserProfile["role"] }>;
  registerUser: (fullName: string, email: string, password: string, phone?: string) => Promise<{ success: boolean; message?: string }>;
  updateUserProfile: (data: { fullName: string; email: string; phone?: string; currentPassword?: string; newPassword?: string }) => Promise<{ success: boolean; message?: string }>;
  logoutUser: () => void;

  // Address Management
  savedAddresses: UserAddress[];
  defaultAddress: UserAddress | null;
  refreshAddresses: () => Promise<void>;
  createAddress: (data: Omit<UserAddress, "id" | "userId" | "createdAt">) => Promise<{ success: boolean; message?: string }>;
  updateAddress: (id: string, data: Partial<Omit<UserAddress, "id" | "userId" | "createdAt">>) => Promise<{ success: boolean; message?: string }>;
  setDefaultAddress: (id: string) => Promise<{ success: boolean; message?: string }>;
  deleteAddress: (id: string) => Promise<{ success: boolean; message?: string }>;

  // Quick notification
  notification: string | null;
  showNotification: (msg: string) => void;

  // Coupon Management
  appliedCoupon: AppliedCoupon | null;
  couponDiscount: number;
  cartCouponCodes: string[];
  applyCoupon: (code: string, estimatedAmount?: number) => Promise<{ success: boolean; message?: string }>;
  removeCoupon: () => void;
}

export interface AppliedCoupon {
  code: string;
  discountPercent?: number;
  discountAmount?: number;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

const CART_STORAGE_KEY = "hm_agarbattis_cart";
const WISHLIST_STORAGE_KEY = "hm_agarbattis_wishlist";
const AUTH_TOKEN_KEY = "hm_agarbattis_token";
const AUTH_USER_KEY = "hm_agarbattis_user";
const COUPON_STORAGE_KEY = "hm_agarbattis_coupon";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";
const CATALOG_BATCH_SIZE = 100;
const SHARED_CATALOG_LIMIT = 500;

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(null);

  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(null);

  const [dbProducts, setDbProducts] = useState<Product[]>([]);
  const [hasLoadedProducts, setHasLoadedProducts] = useState(false);
  const [catalogHasNextPage, setCatalogHasNextPage] = useState(false);
  const [dbCategories, setDbCategories] = useState<any[]>([]);
  const [dbBanners, setDbBanners] = useState<any[]>([]);
  const [isBannersLoading, setIsBannersLoading] = useState(true);
  const [isInitialDataLoading, setIsInitialDataLoading] = useState(true);
  const initialDataResolved = useRef(false);
  const catalogRequestInFlight = useRef<Promise<void> | null>(null);
  const initialDataAttempts = useRef(0);
  const initialDataRetryTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bannerRetryTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bannerRequestInFlight = useRef(false);
  const bannerRequestResolved = useRef(false);
  const bannerRequestAttempts = useRef(0);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  const refreshBanners = async () => {
    if (bannerRequestInFlight.current || bannerRequestResolved.current) return;
    bannerRequestInFlight.current = true;
    bannerRequestAttempts.current += 1;

    try {
      const res = await fetch(`${API_BASE_URL}/banners`, { cache: "no-store", signal: AbortSignal.timeout(10000) });
      const json = res.ok ? await res.json().catch(() => null) : null;
      if (json?.success && Array.isArray(json.data)) {
        setDbBanners(json.data);
        bannerRequestResolved.current = true;
      }
    } catch (error) {
      // Gracefully silence network/offline errors in UI so Next.js doesn't pop up runtime overlay
      console.warn("Promotional banners unavailable from backend, continuing with default state.");
    } finally {
      bannerRequestInFlight.current = false;
      setIsBannersLoading(false);
      if (!bannerRequestResolved.current && bannerRequestAttempts.current < 3) {
        bannerRetryTimer.current = setTimeout(() => void refreshBanners(), 10000);
      }
    }
  };

  const refreshDbData = (): Promise<void> => {
    if (catalogRequestInFlight.current) return catalogRequestInFlight.current;
    if (initialDataRetryTimer.current) {
      clearTimeout(initialDataRetryTimer.current);
      initialDataRetryTimer.current = null;
    }
    const loadCatalog = async () => {
      initialDataAttempts.current += 1;
      let requiredDataLoaded = false;
      try {
        const categoriesLoaded = fetch(`${API_BASE_URL}/categories`, {
          cache: "no-store", signal: AbortSignal.timeout(10000),
        }).then(async (response) => {
          const json = response.ok ? await response.json() : null;
          if (!json?.success || !Array.isArray(json.data)) return false;
          setDbCategories(json.data);
          return true;
        }).catch(() => false);
        const response = await fetch(`${API_BASE_URL}/products?limit=${CATALOG_BATCH_SIZE}`, {
          cache: "no-store", signal: AbortSignal.timeout(10000),
        });
        const prodJson = response.ok ? await response.json() : null;
        if (prodJson?.success && Array.isArray(prodJson.data)) {
          const mapped: Product[] = prodJson.data.map((item: any) => mapDbProductToProduct(item));
          let hasNextPage = Boolean(prodJson.meta?.hasNextPage);
          setCatalogHasNextPage(false);
          setDbProducts([...mapped]);
          setHasLoadedProducts(true);
          // Show the first batch immediately and preserve the shared catalog of up to 500 products.
          for (let page = 2; hasNextPage && page * CATALOG_BATCH_SIZE <= SHARED_CATALOG_LIMIT; page += 1) {
            const response = await fetch(`${API_BASE_URL}/products?page=${page}&limit=${CATALOG_BATCH_SIZE}`, {
              cache: "no-store", signal: AbortSignal.timeout(10000),
            });
            const json = response.ok ? await response.json() : null;
            if (!json?.success || !Array.isArray(json.data)) throw new Error("Catalog page unavailable");
            mapped.push(...json.data.map((item: any) => mapDbProductToProduct(item)));
            hasNextPage = Boolean(json.meta?.hasNextPage);
            setDbProducts([...mapped]);
          }
          setCatalogHasNextPage(hasNextPage);
        }
        requiredDataLoaded = Boolean(
          prodJson?.success && Array.isArray(prodJson.data) &&
          await categoriesLoaded,
        );
      } catch {
        console.warn("Catalog unavailable from backend, retrying shortly.");
      } finally {
        if (!initialDataResolved.current) {
          if (requiredDataLoaded) {
            initialDataResolved.current = true;
            setIsInitialDataLoading(false);
          } else if (initialDataAttempts.current < 3) {
            initialDataRetryTimer.current = setTimeout(() => {
              void refreshDbData();
            }, 5000);
          } else {
            console.warn("Backend catalog unreachable after 3 attempts; continuing without live catalog.");
            setIsInitialDataLoading(false);
          }
        }
      }
    };
    const request = loadCatalog();
    catalogRequestInFlight.current = request;
    const clearRequest = () => {
      if (catalogRequestInFlight.current === request) catalogRequestInFlight.current = null;
    };
    void request.then(clearRequest, clearRequest);
    return request;
  };

  // Hydrate from localStorage & fetch DB data
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) {
        setLines(JSON.parse(savedCart));
      }
      const savedWishlist = localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (savedWishlist) {
        setWishlist(JSON.parse(savedWishlist));
      }
      const savedToken = localStorage.getItem(AUTH_TOKEN_KEY);
      const savedUser = localStorage.getItem(AUTH_USER_KEY);
      if (savedToken && savedUser) {
        setToken(savedToken);
        setUser(JSON.parse(savedUser));
      }
      const savedCoupon = localStorage.getItem(COUPON_STORAGE_KEY);
      if (savedCoupon) {
        setAppliedCoupon(JSON.parse(savedCoupon));
      }
    } catch (e) {
      console.error("Failed to load store from localStorage", e);
    }
    setMounted(true);
    void refreshDbData();
    void refreshBanners();
    return () => {
      if (initialDataRetryTimer.current) clearTimeout(initialDataRetryTimer.current);
      if (bannerRetryTimer.current) clearTimeout(bannerRetryTimer.current);
    };
  }, []);

  // Save to localStorage
  useEffect(() => {
    if (!mounted) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(lines));
    } catch (e) {
      console.error("Failed to save cart to localStorage", e);
    }
  }, [lines, mounted]);

  useEffect(() => {
    if (!mounted) return;
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch (e) {
      console.error("Failed to save wishlist to localStorage", e);
    }
  }, [wishlist, mounted]);

  useEffect(() => {
    if (!mounted) return;
    try {
      if (appliedCoupon) {
        localStorage.setItem(COUPON_STORAGE_KEY, JSON.stringify(appliedCoupon));
      } else {
        localStorage.removeItem(COUPON_STORAGE_KEY);
      }
    } catch (e) {
      console.error("Failed to save coupon to localStorage", e);
    }
  }, [appliedCoupon, mounted]);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => {
      setNotification((curr) => (curr === msg ? null : curr));
    }, 3000);
  };

  const loginUser = async (email: string, password: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        const errorMsg = data.errors && Array.isArray(data.errors) 
          ? data.errors.map((e: any) => e.message).join(". ")
          : (data.message || "Login failed");
        return { success: false, message: errorMsg };
      }

      setToken(data.data.token);
      setUser(data.data.user);
      localStorage.setItem(AUTH_TOKEN_KEY, data.data.token);
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(data.data.user));
      showNotification(`Welcome back, ${data.data.user.fullName}!`);
      return { success: true, role: data.data.user.role };
    } catch (error: any) {
      return { success: false, message: "Network error. Please check server connection." };
    }
  };

  const loginWithGoogle = async (credential: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/google`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ credential }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        return { success: false, message: data.message || "Google sign-in failed." };
      }

      setToken(data.data.token);
      setUser(data.data.user);
      localStorage.setItem(AUTH_TOKEN_KEY, data.data.token);
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(data.data.user));
      showNotification(`Welcome, ${data.data.user.fullName}!`);
      return { success: true, role: data.data.user.role };
    } catch {
      return { success: false, message: "Network error during Google sign-in." };
    }
  };

  const registerUser = async (fullName: string, email: string, password: string, phone?: string) => {
    try {
      const cleanPhone = phone && phone.trim() !== "" ? phone.trim() : undefined;
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName: fullName.trim(), email: email.trim(), password, phone: cleanPhone }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        const errorMsg = data.errors && Array.isArray(data.errors) 
          ? data.errors.map((e: any) => e.message).join(". ")
          : (data.message || "Registration failed");
        return { success: false, message: errorMsg };
      }

      setToken(data.data.token);
      setUser(data.data.user);
      localStorage.setItem(AUTH_TOKEN_KEY, data.data.token);
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(data.data.user));
      showNotification(`Welcome to HM Agarbattis, ${data.data.user.fullName}!`);
      return { success: true };
    } catch (error: any) {
      return { success: false, message: "Network error. Please check server connection." };
    }
  };

  const updateUserProfile = async (data: {
    fullName: string;
    email: string;
    phone?: string;
    currentPassword?: string;
    newPassword?: string;
  }) => {
    if (!token) return { success: false, message: "You are not logged in." };
    try {
      const response = await fetch(`${API_BASE_URL}/auth/profile`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      const resData = await response.json();
      if (!response.ok || !resData.success) {
        return { success: false, message: resData.message || "Failed to update profile." };
      }
      if (resData.data?.user) {
        setUser(resData.data.user);
        localStorage.setItem(AUTH_USER_KEY, JSON.stringify(resData.data.user));
      }
      if (resData.data?.token) {
        setToken(resData.data.token);
        localStorage.setItem(AUTH_TOKEN_KEY, resData.data.token);
      }
      showNotification("Your details are updated.");
      return { success: true };
    } catch {
      return { success: false, message: "Network error while updating profile." };
    }
  };

  // Saved Addresses State
  const [savedAddresses, setSavedAddresses] = useState<UserAddress[]>([]);

  const refreshAddresses = async () => {
    if (!token) {
      setSavedAddresses([]);
      return;
    }
    try {
      const res = await fetch(`${API_BASE_URL}/addresses`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        setToken(null);
        setUser(null);
        localStorage.removeItem(AUTH_TOKEN_KEY);
        localStorage.removeItem(AUTH_USER_KEY);
        setSavedAddresses([]);
        return;
      }
      const data = res.ok ? await res.json().catch(() => null) : null;
      if (res.ok && data?.success && Array.isArray(data.data)) {
        setSavedAddresses(data.data);
      }
    } catch {
      console.warn("Saved addresses unavailable from backend right now.");
    }
  };

  useEffect(() => {
    if (token) {
      refreshAddresses();
    } else {
      setSavedAddresses([]);
    }
  }, [token]);

  const defaultAddress = savedAddresses.find((a) => a.isDefault) || savedAddresses[0] || null;

  const createAddress = async (data: Omit<UserAddress, "id" | "userId" | "createdAt">) => {
    if (!token) return { success: false, message: "Authentication required." };
    try {
      const res = await fetch(`${API_BASE_URL}/addresses`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        return { success: false, message: json.message || "Failed to save address." };
      }
      await refreshAddresses();
      showNotification("Mandir delivery address saved!");
      return { success: true };
    } catch {
      return { success: false, message: "Network error while saving address." };
    }
  };

  const updateAddress = async (id: string, data: Partial<Omit<UserAddress, "id" | "userId" | "createdAt">>) => {
    if (!token) return { success: false, message: "Authentication required." };
    try {
      const res = await fetch(`${API_BASE_URL}/addresses/${id}`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        return { success: false, message: json.message || "Failed to update address." };
      }
      await refreshAddresses();
      showNotification("Address updated successfully!");
      return { success: true };
    } catch {
      return { success: false, message: "Network error while updating address." };
    }
  };

  const setDefaultAddress = async (id: string) => {
    if (!token) return { success: false, message: "Authentication required." };
    try {
      const res = await fetch(`${API_BASE_URL}/addresses/${id}/default`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        return { success: false, message: json.message || "Failed to set default address." };
      }
      await refreshAddresses();
      showNotification("Set as default delivery address!");
      return { success: true };
    } catch {
      return { success: false, message: "Network error setting default address." };
    }
  };

  const deleteAddress = async (id: string) => {
    if (!token) return { success: false, message: "Authentication required." };
    try {
      const res = await fetch(`${API_BASE_URL}/addresses/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        return { success: false, message: json.message || "Failed to delete address." };
      }
      await refreshAddresses();
      showNotification("Address deleted.");
      return { success: true };
    } catch {
      return { success: false, message: "Network error deleting address." };
    }
  };

  const logoutUser = () => {
    setToken(null);
    setUser(null);
    setSavedAddresses([]);
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(AUTH_USER_KEY);
    localStorage.removeItem("hm_recent_confirmed_order");
    localStorage.removeItem("hm_last_order_id");
    sessionStorage.removeItem("hm_checkout_draft");
    sessionStorage.removeItem("hm_active_order_id");
    showNotification("You have logged out.");
  };

  const add = (product: Product, qty = 1) => {
    setLines((prev) => {
      const existingIndex = prev.findIndex((l) => l.product.slug === product.slug);
      if (existingIndex > -1) {
        const next = [...prev];
        next[existingIndex] = {
          ...next[existingIndex],
          qty: next[existingIndex].qty + qty,
        };
        return next;
      }
      return [...prev, { product, qty }];
    });
    showNotification(`Added "${product.name}" to your basket`);
  };

  const remove = (slug: string) => {
    setLines((prev) => prev.filter((l) => l.product.slug !== slug));
  };

  const setQty = (slug: string, qty: number) => {
    if (qty <= 0) {
      remove(slug);
      return;
    }
    setLines((prev) =>
      prev.map((l) => (l.product.slug === slug ? { ...l, qty } : l))
    );
  };

  const clear = () => {
    setLines([]);
  };

  const refreshWishlist = async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE_URL}/wishlist`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        setToken(null);
        setUser(null);
        localStorage.removeItem(AUTH_TOKEN_KEY);
        localStorage.removeItem(AUTH_USER_KEY);
        return;
      }
      const data = res.ok ? await res.json().catch(() => null) : null;
      if (res.ok && data?.success && Array.isArray(data.data)) {
        const slugs = data.data.map((item: any) => item.product?.slug).filter(Boolean);
        setWishlist(slugs);
      }
    } catch {
      console.warn("Wishlist sync unavailable from backend right now.");
    }
  };

  // Sync wishlist when authenticated
  useEffect(() => {
    if (token) {
      const savedLocal = localStorage.getItem(WISHLIST_STORAGE_KEY);
      let localSlugs: string[] = [];
      try {
        if (savedLocal) localSlugs = JSON.parse(savedLocal);
      } catch {}

      if (localSlugs.length > 0) {
        fetch(`${API_BASE_URL}/wishlist/sync`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ items: localSlugs }),
        })
          .then((r) => r.json())
          .then((d) => {
            if (d?.success && Array.isArray(d?.data)) {
              const slugs = d.data.map((item: any) => item.product?.slug).filter(Boolean);
              setWishlist(slugs);
            } else {
              refreshWishlist();
            }
          })
          .catch(() => refreshWishlist());
      } else {
        refreshWishlist();
      }
    }
  }, [token]);

  const toggleWishlist = async (slug: string) => {
    const isCurrentlyWishlisted = wishlist.includes(slug);
    setWishlist((prev) => {
      if (prev.includes(slug)) {
        showNotification("Item removed from your wishlist");
        return prev.filter((s) => s !== slug);
      }
      showNotification("Saved to your wishlist");
      return [...prev, slug];
    });

    if (token) {
      try {
        if (isCurrentlyWishlisted) {
          await fetch(`${API_BASE_URL}/wishlist/${encodeURIComponent(slug)}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
          });
        } else {
          await fetch(`${API_BASE_URL}/wishlist`, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ slug }),
          });
        }
      } catch (err) {
        console.error("Failed to sync wishlist with server", err);
      }
    }
  };

  const isInWishlist = (slug: string) => wishlist.includes(slug);

  const subtotal = lines.reduce((sum, item) => {
    const priceNum = typeof item.product.price === 'number' ? item.product.price : parseFloat(String(item.product.price || "0").replace(/[^0-9.]/g, "")) || 149;
    return sum + priceNum * item.qty;
  }, 0);

  const totalItems = lines.reduce((sum, item) => sum + item.qty, 0);

  const cartCouponCodes = useMemo(() => {
    const codes = new Set<string>();
    lines.forEach((l) => {
      if (l.product.couponCode) codes.add(l.product.couponCode);
      if ((l.product as any).coupon) codes.add((l.product as any).coupon);
    });
    return Array.from(codes);
  }, [lines]);

  const couponDiscount = useMemo(() => {
    if (!appliedCoupon || subtotal <= 0) return 0;
    if (appliedCoupon.discountPercent) {
      return Math.round((subtotal * appliedCoupon.discountPercent) / 100);
    }
    if (appliedCoupon.discountAmount) {
      return Math.min(subtotal, appliedCoupon.discountAmount);
    }
    return 0;
  }, [appliedCoupon, subtotal]);

  const applyCoupon = async (code: string, estimatedAmount?: number) => {
    const cleanCode = code.toUpperCase().trim();
    if (!cleanCode) return { success: false, message: "Please enter a coupon code." };
    const amountToCheck = estimatedAmount !== undefined && estimatedAmount > 0 ? estimatedAmount : subtotal;
    try {
      const res = await fetch(`${API_BASE_URL}/coupons/validate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: cleanCode, cartAmount: amountToCheck }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, message: data.message || "Invalid coupon code." };
      }
      const couponObj: AppliedCoupon = {
        code: cleanCode,
        discountPercent: data.data.discountPercent,
        discountAmount: data.data.discountAmount,
      };
      setAppliedCoupon(couponObj);
      showNotification(`Coupon "${cleanCode}" applied successfully!`);
      return { success: true, message: `Coupon "${cleanCode}" applied!` };
    } catch {
      return { success: false, message: "Unable to validate coupon. Please check connection." };
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    showNotification("Coupon removed.");
  };

  return (
    <StoreContext.Provider
      value={{
        lines,
        add,
        remove,
        setQty,
        clear,
        subtotal,
        totalItems,
        wishlist,
        toggleWishlist,
        isInWishlist,
        refreshWishlist,
        dbProducts,
        hasLoadedProducts,
        catalogHasNextPage,
        dbCategories,
        dbBanners,
        isBannersLoading,
        isInitialDataLoading,
        isStoreHydrated: mounted,
        refreshDbData,
        isCartOpen,
        setIsCartOpen,
        isSearchOpen,
        setIsSearchOpen,
        user,
        token,
        loginUser,
        loginWithGoogle,
        registerUser,
        updateUserProfile,
        logoutUser,
        savedAddresses,
        defaultAddress,
        refreshAddresses,
        createAddress,
        updateAddress,
        setDefaultAddress,
        deleteAddress,
        notification,
        showNotification,
        appliedCoupon,
        couponDiscount,
        cartCouponCodes,
        applyCoupon,
        removeCoupon,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error("useStore must be used within a StoreProvider");
  }
  return context;
}
