import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "outline" | "soft";

const base =
  "inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-control border px-5 text-base font-medium " +
  "transition duration-300 ease-out active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60";

const variants: Record<Variant, string> = {
  primary: "sf-gloss border-primary bg-primary text-white hover:bg-primary-dark",
  outline: "border-primary bg-white/70 text-primary shadow-card backdrop-blur-sm hover:bg-soft",
  soft: "sf-soft-btn border-transparent bg-soft text-primary hover:bg-sage",
};

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button className={`${base} ${variants[variant]} ${className}`} {...props} />;
}
