import type { CSSProperties } from "react";

/** Where the category name pill sits on the photo, in percent of the photo. Null: a small pill in the top right corner. */
export interface LabelBox {
  left: number;
  top: number;
  height: number;
}

/** The honey photo is wide (about 2:1); the other category photos are squares. */
export function isWideImage(width: number | null, height: number | null): boolean {
  return Boolean(width && height && width / height > 1.5);
}

const PILL_RADIUS = "14px 0 0 14px";

/**
 * Inline style for the HTML name pill. With a label box it covers exactly the
 * patched area of the supplied photos; without one it is a compact pill at the
 * top right. Font size scales with the tile width (container query units).
 */
export function labelStyle(box: LabelBox | null, wide: boolean): CSSProperties {
  if (!box) {
    return { right: 0, top: "4%", padding: "0.35em 0.9em", fontSize: "clamp(13px, 5cqw, 18px)", borderRadius: PILL_RADIUS };
  }
  return {
    left: `${box.left}%`,
    right: 0,
    top: `${box.top}%`,
    height: `${box.height}%`,
    padding: "0 6px",
    fontSize: wide ? "clamp(16px, 3.7cqw, 28px)" : "clamp(13px, 6cqw, 22px)",
    borderRadius: PILL_RADIUS,
  };
}
