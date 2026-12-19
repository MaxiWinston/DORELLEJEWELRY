import { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "outline" | "ghost" | "black" | "blackOutline";

const VARIANT_STYLES: Record<Variant, string> = {
  primary:
    "bg-espresso text-ivory hover:bg-walnut focus-visible:outline-espresso",
  secondary:
    "bg-walnut text-ivory hover:bg-espresso focus-visible:outline-walnut",
  outline:
    "border border-clay bg-transparent text-espresso hover:bg-linen focus-visible:outline-espresso",
  ghost:
    "bg-transparent text-espresso hover:bg-linen focus-visible:outline-espresso",
  black:
    "bg-black text-white hover:bg-neutral-800 focus-visible:outline-black",
  blackOutline:
    "border border-neutral-900 bg-white text-black hover:bg-black hover:text-white focus-visible:outline-black",
};

export function Button({
  variant = "primary",
  className = "",
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 px-5 py-3 text-xs font-medium uppercase tracking-[0.16em] transition-all duration-200 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${VARIANT_STYLES[variant]} ${className}`}
      {...props}
    />
  );
}
