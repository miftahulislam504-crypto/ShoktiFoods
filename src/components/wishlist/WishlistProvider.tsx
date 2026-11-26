"use client";

import { createContext, useCallback, useContext, useMemo, useState, useTransition, type ReactNode } from "react";
import { toggleWishlistAction } from "@/features/wishlist/actions";

interface WishlistContextValue {
  ids: ReadonlySet<string>;
  count: number;
  toggle: (productId: string) => void;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

/** The wishlist on this page, or null outside the storefront (the admin preview has no wishlist). */
export const useWishlist = () => useContext(WishlistContext);

const flip = (ids: string[], id: string) => (ids.includes(id) ? ids.filter((x) => x !== id) : [id, ...ids]);

/**
 * Holds the saved product ids so every heart button and the count in the
 * header and bottom bar change together, at once. The server cookie is the
 * truth: a failed save is undone, and a newer list from the server replaces ours.
 */
export function WishlistProvider({ initialIds, children }: { initialIds: string[]; children: ReactNode }) {
  const serverKey = initialIds.join(",");
  const [ids, setIds] = useState(initialIds);
  const [syncedKey, setSyncedKey] = useState(serverKey);
  const [, startTransition] = useTransition();

  if (syncedKey !== serverKey) {
    setSyncedKey(serverKey);
    setIds(initialIds);
  }

  const toggle = useCallback((productId: string) => {
    const id = productId.toLowerCase();
    setIds((current) => flip(current, id));
    startTransition(async () => {
      const result = await toggleWishlistAction(productId);
      if (result.ok) setIds(result.ids);
      else setIds((current) => flip(current, id));
    });
  }, []);

  const value = useMemo(() => ({ ids: new Set(ids), count: ids.length, toggle }), [ids, toggle]);
  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}
