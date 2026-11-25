// Display-side copy of the totals rule. The database (create_order) is the
// authority when an order is placed; keep both in step (see tests/pricing.test.ts).
export interface DeliveryRule {
  chargeMinor: number;
  freeThresholdMinor: number | null;
}

export interface Totals {
  subtotalMinor: number;
  deliveryMinor: number;
  totalMinor: number;
  freeDelivery: boolean;
  /** How much more to add for free delivery; null when already free or there is no threshold. */
  remainingForFreeMinor: number | null;
}

/** Delivery is free when the subtotal (after discounts, before delivery) reaches the threshold. */
export function computeTotals(subtotalMinor: number, rule: DeliveryRule): Totals {
  const threshold = rule.freeThresholdMinor;
  const freeDelivery = threshold !== null && subtotalMinor >= threshold;
  const deliveryMinor = freeDelivery || subtotalMinor === 0 ? 0 : rule.chargeMinor;
  return {
    subtotalMinor,
    deliveryMinor,
    totalMinor: subtotalMinor + deliveryMinor,
    freeDelivery,
    remainingForFreeMinor: threshold !== null && !freeDelivery && subtotalMinor > 0 ? threshold - subtotalMinor : null,
  };
}
