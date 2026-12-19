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
    `flex h-12 min-w-[52px] flex-col items-center justify-center gap-1 font-sans text-xs font-semibold tracking-wide transition-colors ${
      active ? "text-brand-primary" : "text-brand-slate hover:text-brand-primary"
    }`;

  return (
    <nav
      aria-label="Mobile primary"
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-brand-border bg-brand-surface/95 backdrop-blur-md lg:hidden transition-all duration-300 ease-in-out ${
        isFooterVisible
          ? "translate-y-full opacity-0 pointer-events-none"
          : "translate-y-0 opacity-100 pointer-events-auto"
      }`}
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-around px-2">
        <Link href="/" className={itemClass(pathname === "/")}>
          <Home size={20} />
          Home
        </Link>
        <button type="button" className={itemClass(false)} onClick={() => window.dispatchEvent(new Event("hm:open-assistant"))} aria-label="Open help and chat">
          <MessageCircle size={20} />
          Help
        </button>
        <Link href="/shop" className={itemClass(pathname === "/shop")}>
          <Store size={20} />
          Shop
        </Link>
        <button
          type="button"
          onClick={() => setIsSearchOpen(true)}
          className={itemClass(false)}
          aria-label="Search products"
        >
          <Search size={20} />
          Search
        </button>
        <Link href="/contact" className={itemClass(pathname === "/contact")}>
          <Phone size={20} />
          Contact
        </Link>
      </div>
    </nav>
  );
}
