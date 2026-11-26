"use client";

import type { ReactNode } from "react";
import { usePathname } from "@/i18n/navigation";

/** Draws its children on the home page only. The pathname has no language prefix, so "/" is /bn and /en. */
export function HomeOnly({ children }: { children: ReactNode }) {
  return usePathname() === "/" ? children : null;
}
