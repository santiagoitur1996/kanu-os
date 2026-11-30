"use client";

import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input, NativeSelect } from "@/components/ui/input";
import { EmptyState, Progress } from "@/components/ui/misc";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ageInMonths, fmt, formatAge, sessionStart } from "@/lib/dates";
import { activePackages, attendanceStats, byId, creditsLeft, familyPackagesSorted, isExpiringSoon, packageStatus, programFits } from "@/lib/demo/selectors";
import type { DemoState } from "@/lib/demo/types";
import { cn, money } from "@/lib/utils";
import { BookingStatusBadge, PaymentStatusBadge } from "../portal/status";
import { PageHeader, useAdminState } from "./admin-shell";

type Status = "all" | "active" | "expiring" | "none" | "prospect";

export function Students() {
  const state = useAdminState();
  const now = new Date();
  const [q, setQ] = useState("");
  const [program, setProgram] = useState("");
  const [status, setStatus] = useState<Status>("all");
  const [openId, setOpenId] = useState<string | null>(null);

  const rows = useMemo(() => {
    return state.children.map((c) => {
      const fam = byId(state.families, c.familyId)!;
      const pkgs = activePackages(state, c.familyId, now);
      const pkg = pkgs[0];
      const st: Exclude<Status, "all"> = fam.prospect ? "prospect" : !pkg ? "none" : isExpiringSoon(pkg, now) ? "expiring" : "active";
      const lastBooking = state.bookings
        .filter((b) => b.childId === c.id && (b.status === "attended" || b.status === "confirmed"))
        .map((b) => byId(state.sessions, b.sessionId))
        .filter((s): s is NonNullable<typeof s> => !!s && sessionStart(s.date, s.time) <= now)
        .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time))[0];
      return { c, fam, pkg, st, age: ageInMonths(c.birthDate), last: lastBooking };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  const list = rows
    .filter((r) => !q || `${r.c.name} ${r.fam.tutorName} ${r.fam.email}`.toLowerCase().includes(q.toLowerCase()))
    .filter((r) => status === "all" || r.st === status)
    .filter((r) => !program || programFits(byId(state.programs, program)!, r.age))
    .sort((a, b) => a.c.name.localeCompare(b.c.name));

  const counts = { active: rows.filter((r) => r.st === "active").length, expiring: rows.filter((r) => r.st === "expiring").length, none: rows.filter((r) => r.st === "none").length, prospect: rows.filter((r) => r.st === "prospect").length };

  return (
    <div>
      <PageHeader title="Alumnos y familias" description={`${state.children.length} alumnos · ${state.families.length} familias`} />
      <div className="mb-5 flex flex-wrap gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-soft" aria-hidden />
          <Input aria-label="Buscar alumno o tutor" placeholder="Buscar alumno, tutor o correo" value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" />
        </div>
        <NativeSelect aria-label="Filtrar por estado" value={status} onChange={(e) => setStatus(e.target.value as Status)} className="sm:w-56">
          <option value="all">Todos los estados</option>
          <option value="active">Paquete vigente ({counts.active})</option>
          <option value="expiring">Por vencer ({counts.expiring})</option>
          <option value="none">Sin paquete ({counts.none})</option>
          <option value="prospect">Prospecto / muestra ({counts.prospect})</option>
        </NativeSelect>
        <NativeSelect aria-label="Filtrar por programa según edad" value={program} onChange={(e) => setProgram(e.target.value)} className="sm:w-60">
          <option value="">Cualquier programa</option>
          {state.programs.map((p) => <option key={p.id} value={p.id}>Edad para {p.name}</option>)}
        </NativeSelect>
      </div>

      <div className="overflow-hidden rounded-2xl border border-line bg-paper">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="border-b border-line text-left text-xs text-ink-soft">
              <tr>
                <th scope="col" className="px-5 py-3 font-semibold">Alumno</th>
                <th scope="col" className="px-3 py-3 font-semibold">Tutor</th>
                <th scope="col" className="px-3 py-3 font-semibold">Paquete</th>
                <th scope="col" className="px-3 py-3 font-semibold">Última clase</th>
                <th scope="col" className="px-3 py-3 font-semibold">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {list.map((r) => (
                <tr key={r.c.id} className="cursor-pointer transition hover:bg-sage-soft/50" onClick={() => setOpenId(r.c.id)}>
                  <td className="px-5 py-3">
                    <button type="button" className="cursor-pointer text-left font-semibold hover:underline" onClick={(e) => { e.stopPropagation(); setOpenId(r.c.id); }}>
                      {r.c.name}
                    </button>
                    <span className="block text-xs text-ink-soft">{formatAge(r.age)}</span>
                  </td>
                  <td className="px-3 py-3">{r.fam.tutorName}<span className="block text-xs text-ink-soft">{r.fam.phone}</span></td>
                  <td className="px-3 py-3">
                    {r.pkg ? (
                      <div className="w-32">
                        <p className="text-xs">{byId(state.plans, r.pkg.planId)?.name.replace("Paquete ", "")} · {creditsLeft(r.pkg)} rest.</p>
                        <Progress value={(creditsLeft(r.pkg) / r.pkg.credits) * 100} className="mt-1" label="Créditos" />
                      </div>
                    ) : <span className="text-xs text-ink-soft">—</span>}
                  </td>
                  <td className="px-3 py-3 text-xs text-ink-soft">{r.last ? fmt.short(r.last.date) : "—"}</td>
                  <td className="px-3 py-3">
                    {r.st === "active" ? <Badge tone="sage">Activo</Badge> : r.st === "expiring" ? <Badge tone="danger">Por vencer</Badge> : r.st === "prospect" ? <Badge tone="sand">Prospecto</Badge> : <Badge>Sin paquete</Badge>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {list.length === 0 ? <EmptyState className="m-5" title="Sin resultados" body="Prueba con otro nombre o quita los filtros." /> : null}
      </div>

      <Dialog open={!!openId} onOpenChange={(o) => !o && setOpenId(null)}>
        {openId && byId(state.children, openId) ? <StudentFile state={state} childId={openId} /> : null}
      </Dialog>
    </div>
  );
}

function StudentFile({ state, childId }: { state: DemoState; childId: string }) {
  const now = new Date();
  const c = byId(state.children, childId)!;
  const fam = byId(state.families, c.familyId)!;
  const siblings = state.children.filter((x) => x.familyId === fam.id && x.id !== c.id);
  const stats = attendanceStats(state, c.id);
  const history = state.bookings
    .filter((b) => b.childId === c.id)
    .map((b) => ({ b, s: byId(state.sessions, b.sessionId)! }))
    .filter((r) => r.s)
    .sort((a, b) => (b.s.date + b.s.time).localeCompare(a.s.date + a.s.time));
  const pkgs = familyPackagesSorted(state, fam.id);
  const payments = state.payments.filter((p) => p.familyId === fam.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <DialogContent side="right" title={c.name} description={`${formatAge(ageInMonths(c.birthDate))} · Expediente ficticio`}>
      <dl className="grid grid-cols-3 gap-px overflow-hidden rounded-2xl border border-line bg-line text-center">
        {[
          ["Asistencias", String(stats.attended)],
          ["Asistencia", stats.total ? `${Math.round(stats.rate * 100)}%` : "—"],
          ["Pagado", money(payments.filter((p) => p.status === "paid").reduce((a, p) => a + p.amount, 0))],
        ].map(([l, v]) => (
          <div key={l} className="bg-paper p-3">
            <dt className="text-[0.68rem] text-ink-soft">{l}</dt>
            <dd className="mt-1 font-display text-xl tabular">{v}</dd>
          </div>
        ))}
      </dl>

      <section className="mt-6 rounded-2xl bg-sand-soft p-4 text-sm">
        <p className="text-xs font-semibold text-ink-soft">Tutor · {fam.relationship}</p>
        <p className="mt-1 font-semibold">{fam.tutorName}</p>
        <p className="text-ink-soft">{fam.email} · {fam.phone}</p>
        <p className="text-xs text-ink-soft">Familia desde {fmt.date(fam.createdAt)}{siblings.length ? ` · Hermanos: ${siblings.map((s) => s.name).join(", ")}` : ""}</p>
        {c.notes ? <p className="mt-2 border-t border-ink/10 pt-2 italic">“{c.notes}”</p> : null}
      </section>

      <Tabs defaultValue="classes" className="mt-6">
        <TabsList className="w-full">
          <TabsTrigger value="classes" className="flex-1">Clases ({history.length})</TabsTrigger>
          <TabsTrigger value="packages" className="flex-1">Paquetes</TabsTrigger>
          <TabsTrigger value="payments" className="flex-1">Pagos</TabsTrigger>
        </TabsList>
        <TabsContent value="classes" className="mt-4">
          <ul className="divide-y divide-line rounded-2xl border border-line">
            {history.length === 0 ? <li className="p-4 text-sm text-ink-soft">Sin clases registradas.</li> : null}
            {history.map(({ b, s }) => (
              <li key={b.id} className="flex items-center justify-between gap-3 p-3.5 text-sm">
                <span>
                  <span className="block font-semibold">{byId(state.programs, s.programId)?.name}</span>
                  <span className="block text-xs text-ink-soft">{fmt.short(s.date)} · {s.time} · {b.payment === "package" ? "Crédito" : b.payment === "card" ? "Tarjeta" : b.payment === "trial" ? "Muestra" : "Recepción"}</span>
                </span>
                <BookingStatusBadge status={b.status} />
              </li>
            ))}
          </ul>
        </TabsContent>
        <TabsContent value="packages" className="mt-4">
          <ul className="divide-y divide-line rounded-2xl border border-line">
            {pkgs.length === 0 ? <li className="p-4 text-sm text-ink-soft">Sin paquetes.</li> : null}
            {pkgs.map((p) => {
              const st = packageStatus(p, now);
              return (
                <li key={p.id} className="flex items-center justify-between gap-3 p-3.5 text-sm">
                  <span>
                    <span className="block font-semibold">{byId(state.plans, p.planId)?.name}</span>
                    <span className="block text-xs text-ink-soft">{p.used}/{p.credits} usadas · {fmt.date(p.purchasedAt)} → {fmt.date(p.expiresAt)}</span>
                  </span>
                  <Badge tone={st === "active" ? (isExpiringSoon(p, now) ? "danger" : "sage") : "neutral"}>
                    {st === "active" ? (isExpiringSoon(p, now) ? "Por vencer" : "Vigente") : st === "expired" ? "Vencido" : st === "depleted" ? "Agotado" : "Cancelado"}
                  </Badge>
                </li>
              );
            })}
          </ul>
        </TabsContent>
        <TabsContent value="payments" className="mt-4">
          <ul className="divide-y divide-line rounded-2xl border border-line">
            {payments.length === 0 ? <li className="p-4 text-sm text-ink-soft">Sin pagos.</li> : null}
            {payments.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-3 p-3.5 text-sm">
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{p.concept}</span>
                  <span className="block text-xs text-ink-soft">{fmt.date(p.createdAt)}</span>
                </span>
                <span className="flex shrink-0 items-center gap-2">
                  <span className={cn("font-semibold tabular", p.status !== "paid" && "text-ink-soft")}>{money(p.amount)}</span>
                  <PaymentStatusBadge status={p.status} />
                </span>
              </li>
            ))}
          </ul>
        </TabsContent>
      </Tabs>
    </DialogContent>
  );
}
