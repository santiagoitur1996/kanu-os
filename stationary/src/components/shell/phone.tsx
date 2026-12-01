import { cn } from "@/lib/utils";

/** Marco de teléfono para demostraciones dentro de la propuesta. */
export function PhoneFrame({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("relative mx-auto w-full max-w-[340px] rounded-[2.6rem] border border-ink/15 bg-charcoal p-2.5 shadow-[0_40px_80px_-40px_rgba(37,37,34,0.55)]", className)}>
      <div className="relative h-[620px] overflow-hidden rounded-[2.1rem] bg-ivory">
        <div className="absolute left-1/2 top-2 z-20 h-5 w-24 -translate-x-1/2 rounded-full bg-charcoal" aria-hidden />
        <div className="h-full overflow-y-auto scrollbar-none pt-9">{children}</div>
      </div>
    </div>
  );
}
