import { isUuid } from "@/features/cart/cookie";

// After an order is placed the server remembers "<order no>.<secret token>" in an
// httpOnly cookie, so a guest can open their own confirmation page. The token is
// never part of a URL. Order numbers alone are guessable (SF-1001, SF-1002...).
export const LAST_ORDER_COOKIE = "sf_last_order";
export const LAST_ORDER_MAX_AGE = 60 * 60 * 24;

const ORDER_NO = /^SF-\d{1,12}$/;

export const isOrderNo = (value: unknown): value is string => typeof value === "string" && ORDER_NO.test(value);

export const serializeLastOrder = (orderNo: string, token: string): string => `${orderNo}.${token}`;

export function parseLastOrder(raw: string | undefined | null): { orderNo: string; token: string } | null {
  if (!raw) return null;
  const [orderNo, token, extra] = raw.split(".");
  if (extra !== undefined || !isOrderNo(orderNo) || !isUuid(token)) return null;
  return { orderNo, token: token.toLowerCase() };
}
