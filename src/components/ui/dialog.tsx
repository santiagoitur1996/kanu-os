"use client";

import { XIcon } from "lucide-react";
import { Dialog as D } from "radix-ui";
import * as React from "react";
import { cn } from "@/lib/utils";

export const Dialog = D.Root;
export const DialogTrigger = D.Trigger;
export const DialogClose = D.Close;

export function DialogContent({
  className,
  children,
  title,
  description,
  side,
  ...props
}: React.ComponentProps<typeof D.Content> & { title: string; description?: string; side?: "center" | "right" }) {
  const sheet = side === "right";
  return (
    <D.Portal>
      <D.Overlay className="fixed inset-0 z-50 bg-charcoal/40 backdrop-blur-[2px] data-[state=open]:animate-[fade-in_180ms_ease-out]" />
      <D.Content
        className={cn(
          "fixed z-50 flex flex-col bg-paper text-ink shadow-[0_30px_80px_-20px_rgba(41,40,36,0.35)] outline-none",
          sheet
            ? "inset-y-0 right-0 w-full max-w-xl overflow-y-auto border-l border-line data-[state=open]:animate-[sheet-in_260ms_cubic-bezier(.2,.8,.2,1)]"
            : "left-1/2 top-1/2 max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-[3px] data-[state=open]:animate-[pop-in_220ms_cubic-bezier(.2,.8,.2,1)]",
          className,
        )}
        {...props}
      >
        <div className={cn("sticky top-0 z-10 flex items-start justify-between gap-4 bg-paper/95 px-6 pt-6 pb-3 backdrop-blur", sheet && "border-b pb-4")}>
          <div>
            <D.Title className="font-display text-3xl leading-tight">{title}</D.Title>
            {description ? <D.Description className="mt-1 text-sm text-ink-soft">{description}</D.Description> : <D.Description className="sr-only">{title}</D.Description>}
          </div>
          <D.Close className="-mr-2 rounded-[2px] p-2 text-ink-soft transition hover:bg-sand-soft hover:text-ink" aria-label="Cerrar · Close">
            <XIcon className="size-4" />
          </D.Close>
        </div>
        <div className="px-6 pb-6 pt-2">{children}</div>
      </D.Content>
    </D.Portal>
  );
}
