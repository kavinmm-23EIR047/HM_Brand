"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  User, Package, Heart, MapPin, Bell, LogOut, ArrowRight, ShieldCheck,
  Lock, Edit2, Plus, Trash2, CheckCircle2, AlertCircle, X, Save,
  Home, Phone, Mail, Check, RefreshCw, FileText, Printer, Sparkles, ExternalLink, Star,
  ChevronRight, Headphones,
} from "lucide-react";
import { InnerPage } from "@/components/inner-page";
import { useStore, UserAddress } from "@/components/store";
import { AccountPageSkeleton } from "@/components/loading-skeletons";
import { SacredDiyaSvg, SacredLotusSvg } from "@/components/sacred-icons";
import { InvoiceModal } from "@/components/invoice-modal";
import { useWebPush } from "@/components/web-push-manager";
import { GOOGLE_REVIEW_URL } from "@/lib/contact-info";

export default function AccountPage() {
  const {
    wishlist, dbProducts, toggleWishlist, user, token, logoutUser, updateUserProfile,
    savedAddresses, defaultAddress, createAddress,
    updateAddress, setDefaultAddress, deleteAddress, isInitialDataLoading,
  } = useStore();

  const [activeTab, setActiveTab] = useState("profile");

  // Web Push Notifications
  const { isSupported: pushSupported, permission: pushPermission, isSubscribed: pushSubscribed, loading: pushLoading, subscribeUser: subscribePush } = useWebPush({
    role: 'CUSTOMER',
    userId: user?.id,
    token,
  });

  // Orders State & Fetching
  const [orders, setOrders] = useState<any[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);
  const [selectedInvoiceOrder, setSelectedInvoiceOrder] = useState<any | null>(null);

  const fetchUserOrders = useCallback(async () => {
    setLoadingOrders(true);
    setOrdersError(null);
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";
      const headers: Record<string, string> = {};
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }
      const emailParam = user?.email ? `&email=${encodeURIComponent(user.email)}` : "";
      const res = await fetch(`${API_URL}/orders?myOrders=true&limit=50${emailParam}`, {
        headers,
        signal: AbortSignal.timeout(10000),
      });
      const data = res.ok ? await res.json().catch(() => null) : null;
      if (res.ok && data?.success && Array.isArray(data.data)) {
        setOrders(data.data);
      } else {
        setOrdersError("Unable to load orders right now. Please check that the backend service is running and try again.");
      }
    } catch {
      setOrdersError("Could not connect to the orders service. Please ensure the backend server is running and try again.");
    } finally {
      setLoadingOrders(false);
    }
  }, [token, user?.email]);

  useEffect(() => {
    if (token || user) {
      fetchUserOrders();
    }
  }, [token, user, fetchUserOrders]);

  // Profile Edit State & Modal
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileForm, setProfileForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    currentPassword: "",
    newPassword: "",
  });
  const [profileStatus, setProfileStatus] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Address Modal State
  const [addressModal, setAddressModal] = useState<null | "add" | UserAddress>(null);
  const [addressSaving, setAddressSaving] = useState(false);
  const [addressForm, setAddressForm] = useState({
    recipientName: "",
    phone: "",
    street: "",
    city: "",
    state: "Tamil Nadu",
    postalCode: "",
    isDefault: false,
  });
  const [addressStatus, setAddressStatus] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    if (user) {
      setProfileForm({
        fullName: user.fullName || "",
        email: user.email || "",
        phone: user.phone || "",
        currentPassword: "",
        newPassword: "",
      });
    }
  }, [user]);

  const openAddAddressModal = () => {
    setAddressForm({
      recipientName: user?.fullName || "",
      phone: user?.phone || "",
      street: "",
      city: "Coimbatore",
      state: "Tamil Nadu",
      postalCode: "",
      isDefault: savedAddresses.length === 0,
    });
    setAddressModal("add");
    setAddressStatus(null);
  };

  const openEditAddressModal = (addr: UserAddress) => {
    setAddressForm({
      recipientName: addr.recipientName,
      phone: addr.phone,
      street: addr.street,
      city: addr.city,
      state: addr.state,
      postalCode: addr.postalCode,
      isDefault: addr.isDefault,
    });
    setAddressModal(addr);
    setAddressStatus(null);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileStatus(null);

    const payload: any = {
      fullName: profileForm.fullName.trim(),
      email: profileForm.email.trim(),
      phone: profileForm.phone.trim(),
    };

    if (profileForm.newPassword) {
      payload.currentPassword = profileForm.currentPassword;
      payload.newPassword = profileForm.newPassword;
    }

    const res = await updateUserProfile(payload);
    setProfileSaving(false);

    if (res.success) {
      setProfileStatus({ type: "success", text: "Your details are updated." });
      setTimeout(() => {
        setIsEditingProfile(false);
        setProfileStatus(null);
      }, 1200);
    } else {
      setProfileStatus({ type: "error", text: res.message || "Failed to update profile." });
    }
  };

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddressSaving(true);
    setAddressStatus(null);

    let res: { success: boolean; message?: string };
    if (addressModal === "add") {
      res = await createAddress(addressForm);
    } else if (addressModal && typeof addressModal === "object") {
      res = await updateAddress(addressModal.id, addressForm);
    } else {
      return;
    }

    setAddressSaving(false);
    if (res.success) {
      setAddressStatus({ type: "success", text: "Address saved." });
      setTimeout(() => {
        setAddressModal(null);
        setAddressStatus(null);
      }, 1000);
    } else {
      setAddressStatus({ type: "error", text: res.message || "Failed to save address." });
    }
  };

  const handleDeleteAddress = async (id: string, name: string) => {
    if (!confirm(`Remove address for "${name}"?`)) return;
    await deleteAddress(id);
  };

  if (isInitialDataLoading) return <AccountPageSkeleton />;

  if (!user) {
    return (
      <InnerPage
        eyebrow="ACCOUNT"
        title="My account"
        subtitle="Sign in to see your orders and saved items."
      >
        <div className="mx-auto max-w-md px-4 py-14 text-center sm:px-6 sm:py-16">
          <div className="space-y-6 rounded-3xl border border-brand-border bg-brand-surface-warm/60 p-8 shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-brand-accent/60 bg-brand-surface text-brand-primary shadow-xs">
              <Lock size={28} />
            </div>
            <div className="space-y-2">
              <h3 className="font-display text-2xl font-extrabold text-brand-heading">Please sign in</h3>
              <p className="text-xs text-brand-slate">Sign in or create an account to see your orders and addresses.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <Link
                href="/login"
                className="flex items-center justify-center gap-2 rounded-xl bg-brand-primary py-3 text-xs font-extrabold uppercase tracking-wider text-white shadow-xs transition hover:bg-brand-primary-hover"
              >
                <span>Sign In</span>
                <ArrowRight size={15} />
              </Link>
              <Link
                href="/register"
                className="flex items-center justify-center gap-2 rounded-xl border border-brand-border bg-brand-surface py-3 text-xs font-extrabold uppercase tracking-wider text-brand-heading transition hover:bg-brand-surface-soft"
              >
                <span>Create Account</span>
              </Link>
            </div>
          </div>
        </div>
      </InnerPage>
    );
  }

  return (
    <InnerPage
      eyebrow="YOUR ACCOUNT"
      title={`Hi, ${user.fullName}`}
      subtitle="Your orders, addresses and saved items, all in one place."
    >
      <div className="page-container py-8 sm:py-12">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
          
          {/* Sidebar Menu */}
          {/* Account hub: profile card, quick tiles and a settings list (Amazon / Flipkart style) */}
          <aside className="space-y-3 lg:sticky lg:top-24 lg:col-span-4">
            {/* Profile card */}
            <div className="flex items-center gap-3 rounded-2xl border border-brand-border bg-white p-4 shadow-2xs">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-brand-primary font-display text-2xl font-bold text-white ring-4 ring-brand-primary/10">
                {(user.fullName || "?").trim().charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] text-brand-slate">Hello,</p>
                <h3 className="truncate text-base font-bold text-brand-heading">{user.fullName}</h3>
                <p className="truncate text-xs text-brand-slate">{user.email}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab("profile")}
                className="shrink-0 rounded-full border border-brand-border px-3 py-1.5 text-xs font-semibold text-brand-primary transition hover:bg-brand-surface-warm"
              >
                Edit
              </button>
            </div>

            {user.role === "ADMIN" && (
              <Link
                href="/admin"
                className="flex w-full items-center justify-between rounded-2xl bg-brand-primary px-4 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-brand-primary-hover"
              >
                <span className="flex items-center gap-2.5"><ShieldCheck size={18} /> Admin Control Panel</span>
                <ArrowRight size={16} />
              </Link>
            )}

            {/* Quick tiles */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { id: "orders", label: "Orders", hint: "Track, invoices", icon: Package, count: orders.length },
                { id: "wishlist", label: "Wishlist", hint: "Saved items", icon: Heart, count: wishlist.length },
                { id: "addresses", label: "Addresses", hint: "Delivery places", icon: MapPin, count: savedAddresses.length },
                { id: "profile", label: "Profile", hint: "Name, phone", icon: User },
              ].map((tile) => {
                const Icon = tile.icon;
                const active = activeTab === tile.id;
                return (
                  <button
                    key={tile.id}
                    type="button"
                    onClick={() => setActiveTab(tile.id)}
                    aria-pressed={active}
                    className={`relative flex flex-col items-start gap-2 rounded-2xl border bg-white p-3.5 text-left shadow-2xs transition active:scale-[0.98] ${
                      active ? "border-brand-primary ring-2 ring-brand-primary/15" : "border-brand-border hover:border-brand-primary/40"
                    }`}
                  >
                    <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${active ? "bg-brand-primary text-white" : "bg-brand-surface-warm text-brand-primary"}`}>
                      <Icon size={18} />
                    </span>
                    <span>
                      <span className="block text-sm font-bold text-brand-heading">{tile.label}</span>
                      <span className="block text-[11px] text-brand-slate">{tile.hint}</span>
                    </span>
                    {tile.count !== undefined && tile.count > 0 && (
                      <span className="absolute right-3 top-3 min-w-6 rounded-full bg-brand-surface-warm px-2 py-0.5 text-center text-[11px] font-bold text-brand-primary">
                        {tile.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Settings list */}
            <div className="overflow-hidden rounded-2xl border border-brand-border bg-white shadow-2xs">
              <p className="px-4 pb-1 pt-3 text-[11px] font-bold uppercase tracking-wider text-brand-slate">Account settings</p>
              <ul className="divide-y divide-brand-border/70">
                {[
                  { id: "notifications", label: "Notifications", icon: Bell },
                  { id: "addresses", label: "Saved delivery addresses", icon: MapPin },
                  { id: "profile", label: "Profile & login details", icon: Lock },
                ].map((row) => {
                  const Icon = row.icon;
                  return (
                    <li key={row.label}>
                      <button
                        type="button"
                        onClick={() => setActiveTab(row.id)}
                        className={`flex w-full items-center gap-3 px-4 py-3 text-left text-sm transition hover:bg-brand-surface-warm/60 ${activeTab === row.id ? "font-semibold text-brand-primary" : "text-brand-heading"}`}
                      >
                        <Icon size={17} className="shrink-0 text-brand-slate" />
                        <span className="flex-1">{row.label}</span>
                        <ChevronRight size={16} className="text-brand-slate" />
                      </button>
                    </li>
                  );
                })}
                <li>
                  <Link href="/contact" className="flex w-full items-center gap-3 px-4 py-3 text-sm text-brand-heading transition hover:bg-brand-surface-warm/60">
                    <Headphones size={17} className="shrink-0 text-brand-slate" />
                    <span className="flex-1">Help &amp; support</span>
                    <ChevronRight size={16} className="text-brand-slate" />
                  </Link>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={logoutUser}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border border-brand-border bg-white px-4 py-3 text-sm font-semibold text-brand-danger shadow-2xs transition hover:bg-rose-50"
            >
              <LogOut size={16} />
              <span>Log out</span>
            </button>
          </aside>

          {/* Tab Content (Right) */}
          <div className="space-y-6 rounded-3xl border border-brand-border bg-brand-surface p-5 shadow-sm sm:p-7 lg:col-span-8">
            
            {/* 1. MY PROFILE TAB */}
            {activeTab === "profile" && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#C89B3C]/30 pb-4">
                  <div>
                    <h3 className="font-display text-2xl text-[#6B4226] font-bold">
                      Your details
                    </h3>
                    <p className="text-xs text-[#292524]/70">
                      Your name, email and phone number.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setIsEditingProfile(true);
                      setProfileStatus(null);
                    }}
                    className="px-4 py-2.5 bg-[#A90C35] hover:bg-[#870B2B] text-white text-xs font-extrabold rounded-xl shadow transition flex items-center gap-2 shrink-0 self-start sm:self-auto"
                  >
                    <Edit2 size={14} />
                    <span>Edit Profile</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-medium">
                  <div className="p-4 bg-white rounded-2xl border border-[#C89B3C]/30 shadow-xs space-y-1">
                    <span className="text-[#292524]/60 block text-[10px] uppercase font-bold flex items-center gap-1.5">
                      <User size={12} className="text-[#A90C35]" />
                      <span>Full Name</span>
                    </span>
                    <span className="text-[#6B4226] font-extrabold text-sm block">{user.fullName}</span>
                  </div>

                  <div className="p-4 bg-white rounded-2xl border border-[#C89B3C]/30 shadow-xs space-y-1">
                    <span className="text-[#292524]/60 block text-[10px] uppercase font-bold flex items-center gap-1.5">
                      <Mail size={12} className="text-[#A90C35]" />
                      <span>Email Address</span>
                    </span>
                    <span className="text-[#6B4226] font-extrabold text-sm block">{user.email}</span>
                  </div>

                  <div className="p-4 bg-white rounded-2xl border border-[#C89B3C]/30 shadow-xs space-y-1">
                    <span className="text-[#292524]/60 block text-[10px] uppercase font-bold flex items-center gap-1.5">
                      <Phone size={12} className="text-[#A90C35]" />
                      <span>Mobile Phone</span>
                    </span>
                    <span className="text-[#6B4226] font-extrabold text-sm block">
                      {user.phone || <span className="text-brand-muted italic font-normal">Not provided</span>}
                    </span>
                  </div>

                  <div className="p-4 bg-white rounded-2xl border border-[#C89B3C]/30 shadow-xs space-y-1">
                    <span className="text-[#292524]/60 block text-[10px] uppercase font-bold flex items-center gap-1.5">
                      <ShieldCheck size={12} className="text-[#A90C35]" />
                      <span>Account Role</span>
                    </span>
                    <span className="text-[#A90C35] font-extrabold text-sm block">{user.role}</span>
                  </div>
                </div>

                {/* Default Delivery Address Highlight */}
                <div className="p-5 bg-white rounded-2xl border-2 border-[#C89B3C]/40 shadow-xs space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#A90C35] flex items-center gap-1.5">
                      <Home size={14} />
                      <span>Primary Delivery Address (Used in Checkout)</span>
                    </span>
                    <button
                      onClick={() => setActiveTab("addresses")}
                      className="text-xs font-extrabold text-[#6B4226] hover:text-[#A90C35] underline"
                    >
                      Manage Addresses →
                    </button>
                  </div>
                  {defaultAddress ? (
                    <div className="text-xs space-y-1 text-[#292524]">
                      <p className="font-extrabold text-sm text-[#6B4226]">{defaultAddress.recipientName}</p>
                      <p className="text-[#292524]/80">
                        {defaultAddress.street}, {defaultAddress.city}, {defaultAddress.state} - {defaultAddress.postalCode}
                      </p>
                      <p className="text-[#292524]/70 font-semibold">Contact: {defaultAddress.phone}</p>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between pt-1">
                      <p className="text-xs text-[#292524]/70">No default delivery address set yet.</p>
                      <button
                        onClick={openAddAddressModal}
                        className="px-3 py-1.5 bg-[#FFF4D6] hover:bg-[#F4D35E]/50 text-[#6B4226] text-xs font-bold rounded-xl border border-[#C89B3C]/40"
                      >
                        + Add Address
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 2. SAVED ADDRESSES TAB */}
            {activeTab === "addresses" && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#C89B3C]/30 pb-4">
                  <div>
                    <h3 className="font-display text-2xl text-[#6B4226] font-bold">
                      Saved Delivery Addresses
                    </h3>
                    <p className="text-xs text-[#292524]/70">
                      Addresses saved here will automatically appear by default during checkout.
                    </p>
                  </div>
                  <button
                    onClick={openAddAddressModal}
                    className="px-4 py-2.5 bg-[#A90C35] hover:bg-[#870B2B] text-white text-xs font-extrabold rounded-xl shadow transition flex items-center gap-2 shrink-0 self-start sm:self-auto"
                  >
                    <Plus size={16} />
                    <span>Add New Address</span>
                  </button>
                </div>

                {savedAddresses.length === 0 ? (
                  <div className="p-8 text-center bg-white rounded-2xl border border-[#C89B3C]/30 space-y-3">
                    <MapPin size={36} className="mx-auto text-[#C89B3C]/60" />
                    <p className="text-sm font-bold text-[#6B4226]">No delivery addresses saved yet.</p>
                    <p className="text-xs text-[#292524]/70 max-w-sm mx-auto">
                      Save your delivery address for faster checkout on your next order.
                    </p>
                    <button
                      onClick={openAddAddressModal}
                      className="mt-2 px-5 py-2.5 bg-[#A90C35] text-white text-xs font-extrabold rounded-xl shadow"
                    >
                      Add Delivery Address
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {savedAddresses.map((addr) => (
                      <div
                        key={addr.id}
                        className={`p-5 bg-white rounded-2xl border transition shadow-xs flex flex-col justify-between space-y-3 ${
                          addr.isDefault
                            ? "border-[#588157] bg-[#F3FAF3]"
                            : "border-[#C89B3C]/30"
                        }`}
                      >
                        <div className="space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-bold text-sm text-[#6B4226]">{addr.recipientName}</span>
                            {addr.isDefault && (
                              <span className="px-2.5 py-0.5 rounded-btn bg-[#588157] text-white text-ui-11 font-extrabold flex items-center gap-1 shadow-xs whitespace-nowrap">
                                <CheckCircle2 size={11} />
                                <span>DEFAULT DELIVERY</span>
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#292524]/85 leading-relaxed">
                            {addr.street}
                          </p>
                          <p className="text-xs font-semibold text-[#6B4226]">
                            {addr.city}, {addr.state} - <span className="font-mono">{addr.postalCode}</span>
                          </p>
                          <p className="text-xs text-[#292524]/70 font-medium">
                            Phone: <strong className="text-[#6B4226]">{addr.phone}</strong>
                          </p>
                        </div>

                        <div className="pt-2 border-t border-[#C89B3C]/20 flex flex-wrap items-center justify-between gap-2 text-xs">
                          {!addr.isDefault ? (
                            <button
                              type="button"
                              onClick={() => setDefaultAddress(addr.id)}
                              className="text-xs font-extrabold text-[#588157] hover:underline flex items-center gap-1"
                            >
                              <Check size={13} />
                              <span>Make Default Delivery</span>
                            </button>
                          ) : (
                            <span className="text-[11px] font-bold text-[#588157] italic">
                              Active checkout address
                            </span>
                          )}

                          <div className="flex items-center gap-2 ml-auto">
                            <button
                              type="button"
                              onClick={() => openEditAddressModal(addr)}
                              className="p-1.5 text-[#6B4226] hover:bg-[#F4D35E]/30 rounded-lg transition"
                              title="Edit address"
                            >
                              <Edit2 size={14} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteAddress(addr.id, addr.recipientName)}
                              className="p-1.5 text-[#991B1B] hover:bg-[#FEF2F2] rounded-lg transition"
                              title="Delete address"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 3. RECENT ORDERS TAB */}
            {activeTab === "orders" && (
              <div className="space-y-5">
                <div className="flex items-center justify-between border-b border-[#C89B3C]/30 pb-3">
                  <div>
                    <h3 className="font-display text-2xl text-[#6B4226] font-bold">
                      Your orders
                    </h3>
                    <p className="text-xs text-[#292524]/70">
                      See what you ordered and where it is.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <a
                      href={GOOGLE_REVIEW_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#C89B3C] bg-[#FAF7F0] hover:bg-[#F4D35E]/30 text-[#302923] text-xs font-bold transition shadow-2xs"
                    >
                      <Star size={13} className="text-[#F59E0B] fill-[#F59E0B]" />
                      <span>Google Review</span>
                      <ExternalLink size={11} className="text-[#9E1830]" />
                    </a>
                    <button
                      onClick={fetchUserOrders}
                      disabled={loadingOrders}
                      className="p-2 rounded-xl border border-[#C89B3C]/40 text-[#6B4226] hover:bg-[#F4D35E]/30 transition disabled:opacity-50"
                      title="Refresh orders"
                    >
                      <RefreshCw size={14} className={loadingOrders ? "animate-spin" : ""} />
                    </button>
                  </div>
                </div>

                {loadingOrders ? (
                  <div className="text-center py-12 text-xs font-bold text-[#6B4226]/60">
                    Loading your orders...
                  </div>
                ) : ordersError ? (
                  <div className="bg-white p-8 rounded-2xl border border-[#C89B3C]/30 text-center space-y-3">
                    <AlertCircle size={36} className="mx-auto text-[#A90C35]" />
                    <h4 className="font-display text-lg font-bold text-[#6B4226]">
                      Orders temporarily unavailable
                    </h4>
                    <p className="text-xs text-[#292524]/70 max-w-sm mx-auto">
                      {ordersError}
                    </p>
                    <button
                      onClick={fetchUserOrders}
                      className="btn-saffron px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 mt-2"
                    >
                      <RefreshCw size={14} />
                      <span>Retry</span>
                    </button>
                  </div>
                ) : orders.length === 0 ? (
                  <div className="bg-white p-8 rounded-2xl border border-[#C89B3C]/30 text-center space-y-3">
                    <Package size={40} className="mx-auto text-[#C89B3C]" />
                    <h4 className="font-display text-lg font-bold text-[#6B4226]">
                      No orders placed yet
                    </h4>
                    <p className="text-xs text-[#292524]/70 max-w-sm mx-auto">
                      When you place an order, it will show up here.
                    </p>
                    <Link
                      href="/shop"
                      className="btn-saffron px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 mt-2"
                    >
                      <span>Explore Collection</span>
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.map((ord) => {
                      const dateStr = ord.createdAt
                        ? new Date(ord.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })
                        : "Recent";

                      let parsedAddress: any = null;
                      try {
                        parsedAddress = typeof ord.shippingAddress === "string" ? JSON.parse(ord.shippingAddress) : ord.shippingAddress;
                      } catch {}

                      const statusColors: Record<string, string> = {
                        DELIVERED: "bg-[#588157] text-[#FFF8E7]",
                        SHIPPED: "bg-[#2563EB] text-[#FFF8E7]",
                        PROCESSING: "bg-[#C89B3C] text-[#FFF8E7]",
                        CONFIRMED: "bg-[#588157] text-[#FFF8E7]",
                        PENDING: "bg-[#E85D04] text-[#FFF8E7]",
                        CANCELLED: "bg-[#991B1B] text-[#FFF8E7]",
                      };

                      return (
                        <div
                          key={ord.id}
                          className="p-5 bg-white rounded-2xl border border-[#C89B3C]/40 space-y-4 shadow-xs"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#C89B3C]/20 pb-3">
                            <div>
                              <div className="flex items-center gap-2">
                                <span
                                  className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-btn uppercase tracking-wider ${
                                    statusColors[ord.status] || "bg-[#E85D04] text-white"
                                  }`}
                                >
                                  {ord.status}
                                </span>
                                <span className="text-[11px] text-[#292524]/60 font-medium">
                                  Placed on {dateStr}
                                </span>
                              </div>
                              <h4 className="font-mono text-sm font-extrabold text-[#6B4226] mt-1">
                                #{ord.orderNumber}
                              </h4>
                            </div>

                            <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center">
                              <span className="font-extrabold text-[#A90C35] text-base">
                                ₹{ord.totalAmount}
                              </span>
                              <span className="text-[10px] font-bold text-[#292524]/60 uppercase">
                                {ord.paymentMethod} • {ord.paymentStatus}
                              </span>
                            </div>
                          </div>

                          {/* Line items list */}
                          {Array.isArray(ord.items) && ord.items.length > 0 && (
                            <div className="space-y-2 divide-y divide-[#C89B3C]/10">
                              {ord.items.map((item: any) => (
                                <div key={item.id} className="pt-2 first:pt-0 flex items-center justify-between text-xs gap-3">
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    {item.imageUrlSnapshot && (
                                      <img
                                        src={item.imageUrlSnapshot}
                                        alt={item.productNameSnapshot}
                                        className="w-9 h-9 object-cover rounded-lg border border-[#C89B3C]/30 shrink-0"
                                      />
                                    )}
                                    <div className="min-w-0">
                                      <p className="font-bold text-[#6B4226] truncate">
                                        {item.productNameSnapshot}
                                      </p>
                                      <p className="text-[10px] text-[#292524]/60">
                                        Qty: {item.quantity} • ₹{item.unitPriceSnapshot}
                                      </p>
                                    </div>
                                  </div>
                                  <span className="font-bold text-[#6B4226] shrink-0">
                                    ₹{item.totalPrice}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Shipping address details & Google Maps location */}
                          {parsedAddress && (
                            <div className="pt-3 border-t border-[#C89B3C]/20 text-[11px] space-y-1.5">
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                <div className="text-[#292524]/80">
                                  <span className="font-bold text-[#6B4226]">Delivery Destination: </span>
                                  {parsedAddress.recipientName || parsedAddress.name ? `${parsedAddress.recipientName || parsedAddress.name}, ` : ''}
                                  {parsedAddress.addressLine1 || parsedAddress.street || ''}
                                  {parsedAddress.city ? `, ${parsedAddress.city}` : ''}
                                  {parsedAddress.state ? `, ${parsedAddress.state}` : ''}
                                  {parsedAddress.postalCode || parsedAddress.pincode ? ` - ${parsedAddress.postalCode || parsedAddress.pincode}` : ''}
                                </div>
                                {(() => {
                                  const fullAddrStr = [
                                    parsedAddress.recipientName || parsedAddress.name,
                                    parsedAddress.addressLine1 || parsedAddress.street,
                                    parsedAddress.city,
                                    parsedAddress.state || 'Tamil Nadu',
                                    parsedAddress.postalCode || parsedAddress.pincode,
                                    'India',
                                  ].filter(Boolean).join(', ');
                                  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddrStr)}`;
                                  return (
                                    <a
                                      href={mapsUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 text-[11px] font-bold text-[#9E1830] hover:underline shrink-0"
                                    >
                                      <MapPin size={12} className="text-[#C89B3C]" />
                                      <span>View on Google Maps ↗</span>
                                    </a>
                                  );
                                })()}
                              </div>
                            </div>
                          )}

                          {/* Courier tracking & Invoice action bar */}
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-[#C89B3C]/10 text-xs">
                            <div className="flex flex-wrap items-center gap-2">
                              {parsedAddress?.courierName || ord.trackingNumber ? (
                                <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#FAF7F0] border border-[#C89B3C]/30 rounded-lg text-xs font-semibold text-[#302923]">
                                  <span className="text-[#9E1830] font-bold">{parsedAddress?.courierName || 'Temple Express'}:</span>
                                  <span className="font-mono">{ord.trackingNumber || parsedAddress?.trackingNumber}</span>
                                </div>
                              ) : (
                                <span className="text-[11px] text-[#4A3F35] italic">
                                  {ord.status === 'CONFIRMED' || ord.status === 'PROCESSING'
                                    ? 'Blessing & packaging underway in Peelamedu, Coimbatore'
                                    : 'Awaiting dispatch confirmation'}
                                </span>
                              )}
                            </div>

                            {/* Side by side at every width: equal halves on phones, natural width on larger screens */}
                            <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
                              <button
                                type="button"
                                onClick={() => setSelectedInvoiceOrder(ord)}
                                className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg bg-[#9E1830] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition-all hover:bg-[#7A1224]"
                              >
                                <FileText size={14} />
                                <span>Invoice</span>
                              </button>
                              <a
                                href={GOOGLE_REVIEW_URL}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-[#302923]/15 bg-white px-4 py-2.5 text-xs font-bold text-[#302923] shadow-xs transition-all hover:bg-[#FAF6EE]"
                              >
                                <Star size={14} className="fill-[#F59E0B] text-[#F59E0B]" />
                                <span>Rate us</span>
                              </a>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {activeTab === "wishlist" && (
              <div className="space-y-5">
                <div className="border-b border-[#C89B3C]/30 pb-3">
                  <h3 className="font-display text-2xl text-[#6B4226] font-bold">Saved Wishlist</h3>
                  <p className="text-xs text-[#292524]/70">Things you’ve hearted for later.</p>
                </div>
                {wishlist.length === 0 ? (
                  <div className="rounded-2xl border border-[#C89B3C]/30 bg-white p-8 text-center">
                    <Heart size={36} className="mx-auto mb-3 text-[#C89B3C]" />
                    <p className="mb-4 text-sm font-semibold text-[#6B4226]">Your wishlist is empty.</p>
                    <Link href="/shop" className="btn-saffron inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold uppercase tracking-wider">
                      Explore Collection <ArrowRight size={14} />
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {wishlist.map((slug) => {
                      const product = dbProducts.find((item) => item.slug === slug);
                      if (!product) return null;
                      return (
                        <div key={slug} className="flex items-center gap-3 rounded-2xl border border-[#C89B3C]/30 bg-white p-3">
                          <Link href={`/product/${product.slug}`} className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#FFF8E7]">
                            {product.image && <img src={product.image} alt={product.name} className="h-full w-full object-cover" />}
                          </Link>
                          <div className="min-w-0 flex-1">
                            <Link href={`/product/${product.slug}`} className="block truncate text-sm font-bold text-[#6B4226] hover:text-[#A90C35]">{product.name}</Link>
                            <p className="mt-1 text-sm font-extrabold text-[#A90C35]">₹{product.price}</p>
                          </div>
                          <button type="button" onClick={() => toggleWishlist(slug)} className="rounded-lg border border-[#C89B3C]/30 p-2 text-[#A90C35] hover:bg-[#FFF8E7]" aria-label={`Remove ${product.name} from wishlist`}>
                            <Heart size={16} fill="currentColor" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* 4. DEVOTION ALERTS & WEB PUSH TAB */}
            {activeTab === "notifications" && (
              <div className="space-y-5">
                <div className="border-b border-[#C89B3C]/30 pb-3 flex items-center justify-between">
                  <div>
                    <h3 className="font-display text-2xl text-[#6B4226] font-bold">
                      Order and offer alerts
                    </h3>
                    <p className="text-xs text-[#292524]/70">
                      Get a heads-up when your order ships, plus the odd festival offer.
                    </p>
                  </div>
                </div>

                {/* Real-time Web Push Subscription Card */}
                <div className="p-5 bg-gradient-to-br from-[#FFFDF8] to-[#FAF7F0] rounded-2xl border-2 border-[#C89B3C]/40 shadow-sm space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#9E1830] to-[#7A1224] text-[#DFB75A] flex items-center justify-center shrink-0 shadow-md">
                      <Bell className="w-6 h-6 animate-pulse" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="font-serif text-base font-bold text-[#302923]">
                          Turn on notifications
                        </h4>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-btn ${
                          pushSubscribed
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : 'bg-amber-100 text-amber-800 border border-amber-300'
                        }`}>
                          {pushSubscribed ? 'Active & Subscribed' : 'Permission Not Enabled'}
                        </span>
                      </div>
                      <p className="text-xs text-[#4A3F35] mt-1 leading-relaxed">
                        We’ll tell you on this phone or computer when your order is packed and shipped, even if the site is closed.
                      </p>
                    </div>
                  </div>

                  <div className="pt-2 flex flex-wrap items-center gap-3 border-t border-[#EAE1D3]">
                    <button
                      type="button"
                      onClick={() => subscribePush('CUSTOMER', user?.id, token || undefined)}
                      disabled={!pushSupported || pushLoading || pushSubscribed}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition shadow-sm ${
                        pushSubscribed
                          ? 'bg-emerald-600 text-white cursor-default'
                          : 'bg-[#9E1830] hover:bg-[#7A1224] text-white cursor-pointer'
                      }`}
                    >
                      <ShieldCheck size={14} className="text-[#DFB75A]" />
                      <span>
                        {pushSubscribed
                          ? '✓ Real-time Notifications Active'
                          : pushLoading
                          ? 'Subscribing Browser...'
                          : !pushSupported
                          ? 'Use a supported browser or install this site to your iPhone/iPad Home Screen first'
                          : 'Enable Real-time Push Notifications'}
                      </span>
                    </button>
                    <span className="text-[11px] text-[#4A3F35]">
                      Chrome, Edge, Firefox, and Android work in the browser. iPhone/iPad requires iOS 16.4+ and Home Screen installation.
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="p-4 bg-white rounded-2xl border border-[#C89B3C]/30 flex items-start gap-3 shadow-xs">
                    <SacredDiyaSvg className="h-7 w-7 mt-0.5" />
                    <div>
                      <h4 className="font-display text-base font-bold text-[#6B4226]">
                        Your order has shipped
                      </h4>
                      <p className="text-xs text-[#292524]/70 mt-0.5">
                        Your HM Brand parcel is on its way from Coimbatore.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* EDIT PROFILE MODAL */}
      {/* ========================================================================= */}
      {isEditingProfile && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-[#FFF8E7] p-6 sm:p-8 rounded-3xl border-2 border-[#C89B3C]/50 shadow-2xl max-w-lg w-full space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#C89B3C]/30 pb-3">
              <h3 className="font-display text-xl font-bold text-[#6B4226]">Edit Profile Details</h3>
              <button
                onClick={() => setIsEditingProfile(false)}
                className="p-1.5 rounded-full hover:bg-[#F4D35E]/30 text-[#6B4226] transition"
              >
                <X size={18} />
              </button>
            </div>

            {profileStatus && (
              <div
                className={`p-3 rounded-xl text-xs font-bold flex items-center gap-2 ${
                  profileStatus.type === "success"
                    ? "bg-[#ECFDF5] text-[#065F46] border border-[#10B981]"
                    : "bg-[#FEF2F2] text-[#991B1B] border border-[#F87171]"
                }`}
              >
                {profileStatus.type === "success" ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                <span>{profileStatus.text}</span>
              </div>
            )}

            <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-[#6B4226] mb-1">Full Name *</label>
                <input
                  required
                  type="text"
                  value={profileForm.fullName}
                  onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                  className="w-full p-2.5 bg-white rounded-xl border border-[#C89B3C]/40 font-semibold text-xs text-[#292524] focus:outline-none focus:ring-1 focus:ring-[#A90C35]"
                  placeholder="e.g. Sarvathan C"
                />
              </div>

              <div>
                <label className="block font-bold text-[#6B4226] mb-1">Email Address *</label>
                <input
                  required
                  type="email"
                  value={profileForm.email}
                  onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                  className="w-full p-2.5 bg-white rounded-xl border border-[#C89B3C]/40 font-semibold text-xs text-[#292524] focus:outline-none focus:ring-1 focus:ring-[#A90C35]"
                  placeholder="name@example.com"
                />
              </div>

              <div>
                <label className="block font-bold text-[#6B4226] mb-1">Mobile Phone Number</label>
                <input
                  type="tel"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  className="w-full p-2.5 bg-white rounded-xl border border-[#C89B3C]/40 font-semibold text-xs text-[#292524] focus:outline-none focus:ring-1 focus:ring-[#A90C35]"
                  placeholder="+91 98765 43210"
                />
              </div>

              <div className="pt-2 border-t border-[#C89B3C]/20 space-y-2">
                <span className="text-[11px] font-extrabold uppercase text-[#6B4226]/80 block">
                  Change Password (Optional)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-[#6B4226] mb-1">Current Password</label>
                    <input
                      type="password"
                      value={profileForm.currentPassword}
                      onChange={(e) => setProfileForm({ ...profileForm, currentPassword: e.target.value })}
                      className="w-full p-2.5 bg-white rounded-xl border border-[#C89B3C]/40 text-xs text-[#292524] focus:outline-none"
                      placeholder="••••••••"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[#6B4226] mb-1">New Password</label>
                    <input
                      type="password"
                      value={profileForm.newPassword}
                      onChange={(e) => setProfileForm({ ...profileForm, newPassword: e.target.value })}
                      className="w-full p-2.5 bg-white rounded-xl border border-[#C89B3C]/40 text-xs text-[#292524] focus:outline-none"
                      placeholder="Minimum 6 chars"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => setIsEditingProfile(false)}
                  className="px-4 py-2.5 bg-gray-200 text-[#6B4226] font-extrabold rounded-xl text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={profileSaving}
                  className="px-5 py-2.5 bg-[#A90C35] hover:bg-[#870B2B] disabled:opacity-60 text-white font-extrabold rounded-xl shadow text-xs flex items-center gap-1.5"
                >
                  <Save size={14} />
                  <span>{profileSaving ? "Saving..." : "Save Changes"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ADD / EDIT ADDRESS MODAL */}
      {/* ========================================================================= */}
      {addressModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-[#FFF8E7] p-6 sm:p-8 rounded-3xl border-2 border-[#C89B3C]/50 shadow-2xl max-w-lg w-full space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#C89B3C]/30 pb-3">
              <h3 className="font-display text-xl font-bold text-[#6B4226]">
                {addressModal === "add" ? "Add Delivery Address" : "Edit Delivery Address"}
              </h3>
              <button
                onClick={() => setAddressModal(null)}
                className="p-1.5 rounded-full hover:bg-[#F4D35E]/30 text-[#6B4226] transition"
              >
                <X size={18} />
              </button>
            </div>

            {addressStatus && (
              <div
                className={`p-3 rounded-xl text-xs font-bold flex items-center gap-2 ${
                  addressStatus.type === "success"
                    ? "bg-[#ECFDF5] text-[#065F46] border border-[#10B981]"
                    : "bg-[#FEF2F2] text-[#991B1B] border border-[#F87171]"
                }`}
              >
                {addressStatus.type === "success" ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                <span>{addressStatus.text}</span>
              </div>
            )}

            <form onSubmit={handleSaveAddress} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#6B4226] mb-1">Recipient Name *</label>
                  <input
                    required
                    type="text"
                    value={addressForm.recipientName}
                    onChange={(e) => setAddressForm({ ...addressForm, recipientName: e.target.value })}
                    className="w-full p-2.5 bg-white rounded-xl border border-[#C89B3C]/40 font-semibold text-xs text-[#292524] focus:outline-none focus:ring-1 focus:ring-[#A90C35]"
                    placeholder="Full recipient name"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#6B4226] mb-1">Mobile Phone *</label>
                  <input
                    required
                    type="tel"
                    value={addressForm.phone}
                    onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                    className="w-full p-2.5 bg-white rounded-xl border border-[#C89B3C]/40 font-semibold text-xs text-[#292524] focus:outline-none focus:ring-1 focus:ring-[#A90C35]"
                    placeholder="10-digit mobile number"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-[#6B4226] mb-1">Street Address / House No / Apartment *</label>
                <textarea
                  required
                  rows={2}
                  value={addressForm.street}
                  onChange={(e) => setAddressForm({ ...addressForm, street: e.target.value })}
                  className="w-full p-2.5 bg-white rounded-xl border border-[#C89B3C]/40 font-semibold text-xs text-[#292524] focus:outline-none focus:ring-1 focus:ring-[#A90C35]"
                  placeholder="e.g. 143 A Peelamedu Main Road, Sowripalayam"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-[#6B4226] mb-1">City *</label>
                  <input
                    required
                    type="text"
                    value={addressForm.city}
                    onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                    className="w-full p-2.5 bg-white rounded-xl border border-[#C89B3C]/40 font-semibold text-xs text-[#292524] focus:outline-none focus:ring-1 focus:ring-[#A90C35]"
                    placeholder="e.g. Coimbatore"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#6B4226] mb-1">State *</label>
                  <select
                    value={addressForm.state}
                    onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                    className="w-full p-2.5 bg-white rounded-xl border border-[#C89B3C]/40 font-semibold text-xs text-[#292524] focus:outline-none focus:ring-1 focus:ring-[#A90C35]"
                  >
                    {["Tamil Nadu", "Kerala", "Karnataka", "Andhra Pradesh", "Telangana", "Maharashtra", "Delhi", "Gujarat", "Other"].map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-[#6B4226] mb-1">PIN Code *</label>
                  <input
                    required
                    type="text"
                    value={addressForm.postalCode}
                    onChange={(e) => setAddressForm({ ...addressForm, postalCode: e.target.value })}
                    className="w-full p-2.5 bg-white rounded-xl border border-[#C89B3C]/40 font-semibold text-xs text-[#292524] focus:outline-none focus:ring-1 focus:ring-[#A90C35]"
                    placeholder="641028"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={addressForm.isDefault}
                  onChange={(e) => setAddressForm({ ...addressForm, isDefault: e.target.checked })}
                  className="rounded text-[#A90C35] focus:ring-[#A90C35]"
                />
                <span className="text-xs font-bold text-[#6B4226]">
                  Make this my default delivery address for 1-click checkout
                </span>
              </label>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-[#C89B3C]/20">
                <button
                  type="button"
                  onClick={() => setAddressModal(null)}
                  className="px-4 py-2.5 bg-gray-200 text-[#6B4226] font-extrabold rounded-xl text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addressSaving}
                  className="px-5 py-2.5 bg-[#A90C35] hover:bg-[#870B2B] disabled:opacity-60 text-white font-extrabold rounded-xl shadow text-xs flex items-center gap-1.5"
                >
                  <Save size={14} />
                  <span>{addressSaving ? "Saving..." : "Save Address"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Sacred Tax Invoice Modal */}
      <InvoiceModal
        isOpen={Boolean(selectedInvoiceOrder)}
        order={selectedInvoiceOrder}
        onClose={() => setSelectedInvoiceOrder(null)}
      />

    </InnerPage>
  );
}
