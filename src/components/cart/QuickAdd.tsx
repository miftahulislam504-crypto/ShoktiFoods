"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { CartIcon } from "@/components/layout/Icons";
import { quickAddAction } from "@/features/cart/actions";
import { useRouter } from "@/i18n/navigation";
import { useCartDrawer } from "./CartDrawerProvider";

/**
 * "Add to cart" on a product card (single-size, in-stock products only). One tap adds one piece, the header
 * badge updates and the slide-in cart opens. Sits over the card's bottom edge, outside the card link.
 */
export function QuickAdd({ productId }: { productId: string }) {
  const t = useTranslations("card");
  const drawer = useCartDrawer();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [state, setState] = useState<"idle" | "added" | "error">("idle");
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  function add() {
    startTransition(async () => {
      const result = await quickAddAction(productId);
      window.clearTimeout(timer.current);
      setState(result.ok ? "added" : "error");
      if (result.ok) {
        router.refresh();
        drawer?.open();
      }
      timer.current = window.setTimeout(() => setState("idle"), 2000);
    });
  }

  const label = pending ? t("adding") : state === "added" ? t("added") : state === "error" ? t("addFailed") : t("addToCart");
  return (
    <div className="absolute inset-x-2.5 bottom-2.5 sm:inset-x-3 sm:bottom-3">
      <button type="button" onClick={add} disabled={pending}
        className={`inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-control border px-2 text-sm font-medium transition duration-300 ease-out active:scale-[0.96] disabled:opacity-70 ${
          state === "error" ? "border-error bg-white text-error" : state === "added" ? "border-primary bg-primary text-white" : "sf-soft-btn border-transparent bg-soft text-primary hover:bg-primary hover:text-white"
        }`}>
        {state === "added" ? (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="badge-pop h-5 w-5"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
        ) : (
          <CartIcon className="h-[18px] w-[18px]" />
        )}
        <span aria-live="polite">{label}</span>
      </button>
    </div>
  );
}
