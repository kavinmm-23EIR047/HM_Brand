"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, MessageCircle, Search, Store, Phone } from "lucide-react";
import { useStore } from "@/components/store";

export function MobileBottomNav() {
  const pathname = usePathname();
  const { setIsSearchOpen } = useStore();
  const [isFooterVisible, setIsFooterVisible] = useState(false);

  useEffect(() => {
    let frame = 0;
    const updateFooterVisibility = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        const footer = document.getElementById("site-footer") || document.querySelector("footer");
        const nav = document.querySelector<HTMLElement>('[aria-label="Mobile primary"]');
        if (!footer || !nav) {
          setIsFooterVisible(false);
          return;
        }

        const footerBounds = footer.getBoundingClientRect();
        setIsFooterVisible(footerBounds.top < window.innerHeight && footerBounds.bottom > 0);
      });
    };

    updateFooterVisibility();
    window.addEventListener("scroll", updateFooterVisibility, { passive: true });
    window.addEventListener("resize", updateFooterVisibility);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", updateFooterVisibility);
      window.removeEventListener("resize", updateFooterVisibility);
    };
  }, [pathname]);

  if (pathname?.startsWith("/admin") || pathname === "/login" || pathname?.startsWith("/product/")) return null;

  const itemClass = (active: boolean) =>
    `flex h-14 min-w-0 flex-col items-center justify-center gap-0.5 rounded-2xl px-1 font-sans text-[10px] font-semibold tracking-wide transition-all ${
      active
        ? "bg-brand-surface-warm text-brand-primary shadow-2xs"
        : "text-brand-slate hover:bg-brand-surface-soft hover:text-brand-primary"
    }`;

  return (
    <nav
      aria-label="Mobile primary"
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-brand-border/70 bg-brand-surface/95 shadow-[0_-8px_24px_rgba(48,41,35,0.08)] backdrop-blur-md lg:hidden transition-all duration-300 ease-in-out ${
        isFooterVisible
          ? "translate-y-full opacity-0 pointer-events-none"
          : "translate-y-0 opacity-100 pointer-events-auto"
      }`}
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="mx-auto grid h-[4.5rem] max-w-7xl grid-cols-5 items-center gap-1 px-2">
        <Link href="/" className={itemClass(pathname === "/")} aria-current={pathname === "/" ? "page" : undefined}>
          <Home size={19} strokeWidth={pathname === "/" ? 2.2 : 1.8} />
          Home
        </Link>
        <button type="button" className={itemClass(false)} onClick={() => window.dispatchEvent(new Event("hm:open-assistant"))} aria-label="Open help and chat">
          <MessageCircle size={19} strokeWidth={1.8} />
          Help
        </button>
        <Link href="/shop" className={itemClass(pathname === "/shop")} aria-current={pathname === "/shop" ? "page" : undefined}>
          <Store size={19} strokeWidth={pathname === "/shop" ? 2.2 : 1.8} />
          Shop
        </Link>
        <button
          type="button"
          onClick={() => setIsSearchOpen(true)}
          className={itemClass(false)}
          aria-label="Search products"
        >
          <Search size={19} strokeWidth={1.8} />
          Search
        </button>
        <Link href="/contact" className={itemClass(pathname === "/contact")} aria-current={pathname === "/contact" ? "page" : undefined}>
          <Phone size={19} strokeWidth={pathname === "/contact" ? 2.2 : 1.8} />
          Contact
        </Link>
      </div>
    </nav>
  );
}
