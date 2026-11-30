"use client";

import { Slider as S } from "radix-ui";
import * as React from "react";
import { cn } from "@/lib/utils";

export function Slider({ className, label, ...props }: React.ComponentProps<typeof S.Root> & { label: string }) {
  return (
    <S.Root className={cn("relative flex h-5 w-full touch-none select-none items-center", className)} {...props}>
      <S.Track className="relative h-1.5 grow overflow-hidden rounded-full bg-forest/15">
        <S.Range className="absolute h-full rounded-full bg-forest" />
      </S.Track>
      <S.Thumb
        aria-label={label}
        className="block size-5 cursor-grab rounded-full border-2 border-forest bg-paper shadow transition hover:scale-110 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-forest/20 active:cursor-grabbing"
      />
    </S.Root>
  );
}
