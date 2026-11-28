"use client";

import type { ReactNode } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { useCartDrawer } from "./CartDrawerProvider";

/**
 * The cart icon in the header. A plain tap opens the slide-in cart; the link to /cart still works for
 * middle-click, "open in new tab", no JavaScript, and on the cart and checkout pages themselves.
 */
export function CartButton({ label, className, children }: { label: string; className: string; children: ReactNode }) {
  const drawer = useCartDrawer();
  const pathname = usePathname();
  const onCartPage = pathname === "/cart" || pathname.startsWith("/checkout");
  return (
    <Link href="/cart" aria-label={label} aria-haspopup={onCartPage ? undefined : "dialog"} className={className}
      onClick={(event) => {
        if (!drawer || onCartPage || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        drawer.open();
      }}>
      {children}
    </Link>
  );
}
