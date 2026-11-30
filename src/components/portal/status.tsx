import { Badge } from "@/components/ui/badge";
import type { BookingStatus, PaymentStatus } from "@/lib/demo/types";

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  const map: Record<BookingStatus, [string, React.ComponentProps<typeof Badge>["tone"]]> = {
    confirmed: ["Confirmada", "sage"],
    attended: ["Asistió", "forest"],
    no_show: ["Falta", "clay"],
    cancelled: ["Cancelada", "neutral"],
    late_cancel: ["Cancelación tardía", "danger"],
  };
  const [label, tone] = map[status];
  return <Badge tone={tone}>{label}</Badge>;
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const map: Record<PaymentStatus, [string, React.ComponentProps<typeof Badge>["tone"]]> = {
    paid: ["Pagado", "sage"],
    pending: ["Pendiente", "sand"],
    failed: ["Rechazado", "danger"],
    refunded: ["Reembolsado", "neutral"],
  };
  const [label, tone] = map[status];
  return <Badge tone={tone}>{label}</Badge>;
}
