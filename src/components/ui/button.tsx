import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import * as React from "react";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-[background,color,box-shadow,transform] duration-200 outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2 focus-visible:ring-offset-cream disabled:pointer-events-none disabled:opacity-45 active:translate-y-px [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 cursor-pointer",
  {
    variants: {
      variant: {
        default: "bg-forest text-cream hover:bg-forest-deep",
        clay: "bg-clay text-ink hover:bg-[color-mix(in_oklab,var(--kanu-clay)_85%,black)]",
        outline: "border border-forest/25 bg-paper text-ink hover:border-forest/50 hover:bg-sage-soft",
        ghost: "text-ink hover:bg-sage-soft",
        soft: "bg-sage-soft text-forest hover:bg-[color-mix(in_oklab,var(--kanu-sage)_45%,var(--kanu-cream))]",
        link: "rounded-none px-0 text-forest underline-offset-4 hover:underline",
        danger: "bg-danger text-paper hover:bg-[color-mix(in_oklab,var(--kanu-danger)_85%,black)]",
      },
      size: {
        default: "h-10 px-5",
        sm: "h-8 px-3.5 text-[0.8rem]",
        lg: "h-12 px-7 text-[0.95rem]",
        icon: "size-10",
        "icon-sm": "size-8",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "button";
  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}
