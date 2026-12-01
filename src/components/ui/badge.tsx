import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";
import { cn } from "@/lib/utils";

export const badgeVariants = cva(
  "inline-flex items-center gap-1 whitespace-nowrap rounded-[2px] px-2 py-0.5 text-[0.66rem] font-semibold uppercase leading-5 tracking-[0.08em] [&_svg]:size-3",
  {
    variants: {
      tone: {
        neutral: "bg-charcoal/[0.06] text-ink-soft",
        sand: "bg-sand-soft text-charcoal",
        olive: "bg-olive-soft text-[color-mix(in_oklab,var(--ih-olive)_45%,var(--ih-charcoal))]",
        petrol: "bg-petrol-soft text-petrol",
        solid: "bg-petrol text-ivory",
        navy: "bg-navy text-ivory",
        clay: "bg-clay-soft text-[color-mix(in_oklab,var(--ih-clay)_35%,var(--ih-charcoal))]",
        danger: "bg-danger-soft text-danger",
        outline: "border border-line-strong text-ink-soft",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

export function Badge({ className, tone, ...props }: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}
