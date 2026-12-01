import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import * as React from "react";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-[2px] text-[0.78rem] font-medium uppercase tracking-[0.12em] transition-[background,color,border-color,transform] duration-200 outline-none focus-visible:ring-2 focus-visible:ring-petrol focus-visible:ring-offset-2 focus-visible:ring-offset-ivory disabled:pointer-events-none disabled:opacity-40 active:translate-y-px [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-charcoal text-ivory hover:bg-navy",
        petrol: "bg-petrol text-ivory hover:bg-petrol-deep",
        clay: "bg-clay text-charcoal hover:bg-[color-mix(in_oklab,var(--ih-clay)_85%,black)]",
        outline: "border border-line-strong bg-transparent text-charcoal hover:border-charcoal",
        ghost: "text-charcoal hover:bg-sand-soft",
        soft: "bg-sand-soft text-charcoal hover:bg-sand",
        link: "h-auto rounded-none px-0 text-charcoal underline decoration-line-strong underline-offset-[6px] hover:decoration-charcoal",
        danger: "bg-danger text-ivory hover:bg-[color-mix(in_oklab,var(--ih-danger)_85%,black)]",
        light: "bg-ivory text-charcoal hover:bg-sand",
      },
      size: {
        default: "h-10 px-5",
        sm: "h-8 px-3.5 text-[0.7rem]",
        lg: "h-12 px-8",
        icon: "size-10 tracking-normal",
        "icon-sm": "size-8 tracking-normal",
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
  type,
  ...props
}: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "button";
  return <Comp data-slot="button" type={asChild ? undefined : (type ?? "button")} className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}
