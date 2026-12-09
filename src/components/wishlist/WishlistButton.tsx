"use client";

import { useTranslations } from "next-intl";
import { HeartIcon } from "@/components/layout/Icons";
import { useWishlist } from "./WishlistProvider";

/**
 * Heart button. "icon" sits on the top right corner of a product card (the card
 * must be position: relative); "text" is the labelled button on the product page.
 * It is a toggle: aria-pressed tells a screen reader whether the product is saved.
 */
export function WishlistButton({ productId, name, variant = "icon" }: { productId: string; name: string; variant?: "icon" | "text" }) {
  const t = useTranslations("wishlist");
  const wishlist = useWishlist();
  if (!wishlist) return null;
  const saved = wishlist.ids.has(productId.toLowerCase());
  const toggle = () => wishlist.toggle(productId);

  if (variant === "text") {
    return (
      <button type="button" aria-pressed={saved} onClick={toggle}
        className="inline-flex min-h-11 items-center gap-2 text-[15px] font-medium text-primary transition-colors hover:text-primary-dark">
        <HeartIcon filled={saved} />
        {saved ? t("saved") : t("save")}
      </button>
    );
  }
  return (
    <button type="button" aria-pressed={saved} aria-label={t("buttonNamed", { name })} onClick={toggle}
      className="group/heart absolute right-3 top-3 z-10 inline-flex h-11 w-11 items-center justify-center sm:right-3.5 sm:top-3.5">
      <span className={`inline-flex h-8 w-8 items-center justify-center rounded-full border bg-white/70 shadow-card backdrop-blur-md transition duration-300 group-hover/heart:scale-110 group-hover/heart:border-primary group-active/heart:scale-90 ${
        saved ? "border-primary text-primary" : "border-white/80 text-heading"
      }`}>
        <HeartIcon filled={saved} width={18} height={18} />
      </span>
    </button>
  );
}
