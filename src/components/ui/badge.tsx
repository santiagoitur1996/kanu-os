import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";
import { cn } from "@/lib/utils";

export const badgeVariants = cva(
  "inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[0.7rem] font-semibold leading-5 [&_svg]:size-3",
  {
    variants: {
      tone: {
        neutral: "bg-ink/[0.06] text-ink-soft",
        sage: "bg-sage-soft text-forest",
        forest: "bg-forest text-cream",
        clay: "bg-clay-soft text-[color-mix(in_oklab,var(--kanu-clay)_40%,var(--kanu-ink))]",
        sand: "bg-sand-soft text-[color-mix(in_oklab,var(--kanu-sand)_35%,var(--kanu-ink))]",
        danger: "bg-danger-soft text-danger",
        outline: "border border-forest/25 text-ink-soft",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

export function Badge({ className, tone, ...props }: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}
