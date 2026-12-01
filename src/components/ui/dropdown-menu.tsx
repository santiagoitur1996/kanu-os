"use client";

import { DropdownMenu as M } from "radix-ui";
import * as React from "react";
import { cn } from "@/lib/utils";

export const DropdownMenu = M.Root;
export const DropdownMenuTrigger = M.Trigger;

export function DropdownMenuContent({ className, sideOffset = 8, ...props }: React.ComponentProps<typeof M.Content>) {
  return (
    <M.Portal>
      <M.Content
        sideOffset={sideOffset}
        className={cn("z-[60] min-w-52 rounded-[2px] border bg-paper p-1.5 text-sm text-ink shadow-[0_18px_50px_-18px_rgba(41,40,36,0.35)] data-[state=open]:animate-[menu-in_150ms_ease-out]", className)}
        {...props}
      />
    </M.Portal>
  );
}

export function DropdownMenuItem({ className, ...props }: React.ComponentProps<typeof M.Item>) {
  return (
    <M.Item
      className={cn("flex cursor-pointer select-none items-center gap-2.5 rounded-[2px] px-2.5 py-2 outline-none transition data-[highlighted]:bg-sand-soft data-[disabled]:opacity-40 [&_svg]:size-4 [&_svg]:text-petrol", className)}
      {...props}
    />
  );
}

export function DropdownMenuLabel({ className, ...props }: React.ComponentProps<typeof M.Label>) {
  return <M.Label className={cn("px-2.5 pb-1 pt-1.5 text-[0.68rem] font-bold uppercase tracking-[0.14em] text-ink-soft", className)} {...props} />;
}

export function DropdownMenuSeparator({ className, ...props }: React.ComponentProps<typeof M.Separator>) {
  return <M.Separator className={cn("my-1.5 h-px bg-line", className)} {...props} />;
}
