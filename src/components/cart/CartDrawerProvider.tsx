"use client";

import dynamic from "next/dynamic";
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

// The drawer is loaded only the first time someone opens it, so it adds nothing to the first page load.
const CartDrawer = dynamic(() => import("./CartDrawer"), { ssr: false });

const CartDrawerContext = createContext<{ open: () => void } | null>(null);

/** Opens the slide-in cart. Null outside the storefront (the admin preview), where cart buttons just add. */
export const useCartDrawer = () => useContext(CartDrawerContext);

export function CartDrawerProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);
  const value = useMemo(() => ({ open }), [open]);
  return (
    <CartDrawerContext.Provider value={value}>
      {children}
      {isOpen ? <CartDrawer onClose={close} /> : null}
    </CartDrawerContext.Provider>
  );
}
