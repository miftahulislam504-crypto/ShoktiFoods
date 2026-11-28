import { MAX_QUANTITY } from "./cookie";
import type { DrawerCart } from "./actions";

export type DrawerIntent = "increase" | "decrease" | "remove";

/** Shows a quantity change at once; the server's answer replaces it a moment later. */
export function applyIntent(cart: DrawerCart, variantId: string, intent: DrawerIntent): DrawerCart {
  const lines = cart.lines.flatMap((line) => {
    if (line.variantId !== variantId) return [line];
    const quantity = intent === "remove" ? 0 : Math.min(MAX_QUANTITY, line.quantity + (intent === "increase" ? 1 : -1));
    return quantity < 1 ? [] : [{ ...line, quantity }];
  });
  return {
    ...cart,
    lines,
    count: lines.reduce((sum, l) => sum + l.quantity, 0),
    subtotalMinor: lines.reduce((sum, l) => sum + l.quantity * l.unitPriceMinor, 0),
  };
}

/** Share of the free-delivery goal reached (0 to 100), or null when there is no goal to show. */
export function freeDeliveryPercent(cart: DrawerCart): number | null {
  if (cart.remainingForFreeMinor !== null) {
    return Math.min(100, Math.round((cart.subtotalMinor / (cart.subtotalMinor + cart.remainingForFreeMinor)) * 100));
  }
  return cart.freeDelivery && cart.subtotalMinor > 0 ? 100 : null;
}
