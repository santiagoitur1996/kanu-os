import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";
import { cn } from "@/lib/utils";

export const badgeVariants = cva(
  "inline-flex items-center gap-1 whitespace-nowrap rounded-[3px] px-2 py-0.5 text-[0.68rem] font-semibold tracking-[0.02em] leading-5 [&_svg]:size-3",
  {
    variants: {
      tone: {
        neutral: "bg-ink/[0.06] text-ink-soft",
        sand: "bg-sand-soft text-ink",
        olive: "bg-olive-soft text-[color-mix(in_oklab,var(--st-olive)_55%,var(--st-charcoal))]",
        ink: "bg-ink text-ivory",
        taupe: "bg-taupe-soft text-[color-mix(in_oklab,var(--st-taupe)_40%,var(--st-charcoal))]",
        success: "bg-[color-mix(in_oklab,var(--st-success)_16%,var(--st-ivory))] text-success",
        danger: "bg-danger-soft text-danger",
        outline: "border border-ink/20 text-ink-soft",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

export function Badge({ className, tone, ...props }: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}
