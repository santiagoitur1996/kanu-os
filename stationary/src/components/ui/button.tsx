import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import * as React from "react";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-[3px] text-[0.82rem] font-semibold tracking-[0.01em] transition-[background,color,border-color,transform] duration-200 outline-none focus-visible:ring-2 focus-visible:ring-olive focus-visible:ring-offset-2 focus-visible:ring-offset-ivory disabled:pointer-events-none disabled:opacity-40 active:translate-y-px [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 cursor-pointer",
  {
    variants: {
      variant: {
        default: "bg-ink text-ivory hover:bg-[color-mix(in_oklab,var(--st-charcoal)_82%,var(--st-olive))]",
        olive: "bg-olive text-ivory hover:bg-[color-mix(in_oklab,var(--st-olive)_80%,black)]",
        outline: "border border-ink/20 bg-transparent text-ink hover:border-ink/60",
        ghost: "text-ink hover:bg-sand-soft",
        soft: "bg-sand-soft text-ink hover:bg-sand",
        light: "bg-ivory text-ink hover:bg-paper",
        link: "rounded-none px-0 text-ink underline decoration-ink/30 underline-offset-[5px] hover:decoration-ink",
        danger: "bg-danger text-paper hover:bg-[color-mix(in_oklab,var(--st-danger)_85%,black)]",
      },
      size: {
        default: "h-10 px-5",
        sm: "h-8 px-3.5 text-[0.76rem]",
        lg: "h-12 px-7 text-[0.86rem] tracking-[0.04em]",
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
