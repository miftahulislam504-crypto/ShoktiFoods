"use client";

import { useState, type ComponentProps } from "react";
import { Link } from "@/i18n/navigation";

/**
 * A link that prefetches its page only when a finger or mouse shows interest (touch, hover or keyboard focus),
 * not as soon as it scrolls into view. The home page can list a hundred products; prefetching all of them
 * would cost a hundred requests per visit. Prefetching only works in the production build.
 */
export function IntentLink({ onMouseEnter, onTouchStart, onFocus, ...props }: ComponentProps<typeof Link>) {
  const [interested, setInterested] = useState(false);
  return (
    <Link {...props} prefetch={interested ? null : false}
      onMouseEnter={(event) => { setInterested(true); onMouseEnter?.(event); }}
      onTouchStart={(event) => { setInterested(true); onTouchStart?.(event); }}
      onFocus={(event) => { setInterested(true); onFocus?.(event); }} />
  );
}
