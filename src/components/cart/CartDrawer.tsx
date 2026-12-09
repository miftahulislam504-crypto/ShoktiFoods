"use client";

import { useCallback, useEffect, useRef, useState, useTransition, type KeyboardEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { CloseIcon } from "@/components/layout/Icons";
import { getCartDrawerAction, updateCartLineAction, type DrawerCart, type DrawerLine } from "@/features/cart/actions";
import { applyIntent, type DrawerIntent } from "@/features/cart/drawer";
import { Link, useRouter } from "@/i18n/navigation";
import type { Locale } from "@/i18n/locales";
import { formatNumber } from "@/lib/format";
import { DrawerFooter } from "./DrawerFooter";
import { DrawerLineRow } from "./DrawerLineRow";

/** Slide-in cart with a frosted backdrop. Loaded on demand by CartDrawerProvider. */
export default function CartDrawer({ onClose }: { onClose: () => void }) {
  const t = useTranslations("cart");
  const tc = useTranslations("common");
  const locale = useLocale() as Locale;
  const router = useRouter();
  const [cart, setCart] = useState<DrawerCart | null>(null);
  const [failed, setFailed] = useState(false);
  const [shown, setShown] = useState(false);
  const [, startTransition] = useTransition();
  const panel = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  const load = useCallback(async () => {
    try {
      setCart(await getCartDrawerAction(locale));
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [locale]);

  useEffect(() => { void load(); }, [load]);

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const frame = requestAnimationFrame(() => { setShown(true); closeButton.current?.focus(); });
    return () => {
      cancelAnimationFrame(frame);
      document.body.style.overflow = overflow;
      before?.focus?.();
    };
  }, []);

  const close = useCallback(() => {
    setShown(false);
    window.setTimeout(onClose, 260);
  }, [onClose]);

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape") return close();
    if (event.key !== "Tab") return;
    const items = panel.current?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
    if (!items?.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }

  function change(line: DrawerLine, intent: DrawerIntent) {
    setCart((current) => current && applyIntent(current, line.variantId, intent));
    startTransition(async () => {
      const data = new FormData();
      data.set("variantId", line.variantId);
      data.set("intent", intent);
      await updateCartLineAction(data);
      await load();
      router.refresh();
    });
  }

  return (
    <div role="dialog" aria-modal="true" aria-label={t("drawerTitle")} onKeyDown={onKeyDown} className="fixed inset-0 z-50">
      <div aria-hidden="true" onClick={close}
        className={`absolute inset-0 bg-heading/40 backdrop-blur-sm transition-opacity duration-300 ${shown ? "opacity-100" : "opacity-0"}`} />
      <div ref={panel}
        className={`absolute inset-y-0 right-0 sf-sheet flex w-full max-w-[420px] flex-col border-l border-white/70 bg-white/80 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${shown ? "translate-x-0" : "translate-x-full"}`}>
        <div className="flex items-center justify-between border-b border-line/70 px-4 py-2 pt-[max(0.5rem,env(safe-area-inset-top))]">
          <h2 className="text-lg font-semibold text-heading">
            {t("drawerTitle")}{cart && cart.count > 0 ? <span className="ml-2 text-sm font-medium text-muted">({formatNumber(cart.count, locale)})</span> : null}
          </h2>
          <button ref={closeButton} type="button" onClick={close} aria-label={tc("close")}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-heading transition active:scale-90 hover:bg-soft">
            <CloseIcon className="h-6 w-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-4">
          {failed ? (
            <p role="alert" className="py-10 text-center text-error">{t("loadFailed")}</p>
          ) : !cart ? (
            <div aria-busy="true" className="skeleton space-y-4 py-5">
              {[0, 1, 2].map((i) => <div key={i} className="h-20 rounded-card bg-soft" />)}
            </div>
          ) : cart.lines.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-heading">{t("empty")}</p>
              <Link href="/shop" onClick={close} className="mt-5 inline-flex min-h-11 items-center justify-center rounded-control border border-primary px-6 font-medium text-primary transition active:scale-[0.97] hover:bg-soft">{t("continue")}</Link>
            </div>
          ) : (
            <ul className="sf-stagger divide-y divide-line/70">
              {cart.lines.map((line) => <DrawerLineRow key={line.variantId} line={line} onChange={change} onNavigate={close} />)}
            </ul>
          )}
        </div>

        {cart && cart.lines.length > 0 ? <DrawerFooter cart={cart} onNavigate={close} /> : null}
      </div>
    </div>
  );
}
