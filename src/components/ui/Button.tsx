import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "outline";

const base =
  "inline-flex min-h-11 w-full items-center justify-center rounded-control border px-5 text-base font-medium " +
  "transition duration-200 ease-out active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60";

const variants: Record<Variant, string> = {
  primary: "border-primary bg-primary text-white hover:bg-primary-dark",
  outline: "border-primary bg-white text-primary hover:bg-soft",
};

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button className={`${base} ${variants[variant]} ${className}`} {...props} />;
}
