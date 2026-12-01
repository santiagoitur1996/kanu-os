"use client";

import { Mail, MessageCircle, Play, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { relativeTime } from "@/lib/dates";
import { testAutomation, toggleAutomation } from "@/lib/demo/engine";
import { clientName } from "@/lib/demo/selectors";
import { useAction } from "@/lib/demo/store";
import type { Channel } from "@/lib/demo/types";
import { useNow } from "@/lib/use-now";
import { cn } from "@/lib/utils";
import { PageHeader, Panel, useAdmin } from "./shell";

const CAT = { comercial: "Seguimiento comercial", sesiones: "Recordatorios de sesión", galerias: "Galerías y entrega", temporada: "Campañas de temporada" } as const;

function ChannelIcon({ c }: { c: Channel }) {
  const Icon = c === "email" ? Mail : c === "whatsapp" ? MessageCircle : Zap;
  return <Icon className="size-3.5" aria-label={c === "email" ? "Correo" : c === "whatsapp" ? "WhatsApp" : "Sistema"} />;
}

export function Automations() {
  const s = useAdmin();
  const run = useAction();
  const now = useNow();
  return (
    <div>
      <PageHeader title="Automatizaciones" description="Flujos de seguimiento comercial, recordatorios, avisos de galería, entrega y campañas de temporada. En esta demo todos los envíos son simulados: no se envía ningún correo ni WhatsApp." />
      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          {s.automations.map((a) => (
            <section key={a.id} className={cn("border border-line bg-paper transition", !a.active && "opacity-60")}>
              <header className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-3.5">
                <div className="min-w-0 flex-1">
                  <p className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-ink-soft">{CAT[a.category]}</p>
                  <h2 className="font-display text-2xl">{a.name}</h2>
                </div>
                <Button size="sm" variant="outline" onClick={() => run((st, n) => testAutomation(st, a.id, n), { notify: true })}><Play /> Simular</Button>
                <label className="flex items-center gap-2 text-xs"><Switch checked={a.active} onCheckedChange={() => run((st) => toggleAutomation(st, a.id), { notify: true })} aria-label={`Activar ${a.name}`} /> {a.active ? "Activa" : "Pausada"}</label>
              </header>
              <ol className="flex flex-col gap-0 overflow-x-auto p-5 md:flex-row md:items-stretch">
                <li className="flex shrink-0 flex-col justify-center border border-ink bg-ink px-4 py-3 text-ivory md:w-48">
                  <span className="text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-ivory/60">Disparador</span>
                  <span className="mt-1 text-sm">{a.trigger}</span>
                </li>
                {a.steps.map((st, i) => (
                  <li key={i} className="flex items-stretch md:flex-row">
                    <span className="mx-auto h-5 w-px bg-ink/25 md:mx-0 md:my-auto md:h-px md:w-6" aria-hidden />
                    <div className="w-full border border-line bg-ivory px-4 py-3 md:w-56">
                      <div className="flex items-center justify-between text-xs text-ink-soft">
                        <span className="flex items-center gap-1.5"><ChannelIcon c={st.channel} /> {st.channel === "email" ? "Correo" : "WhatsApp"}</span>
                        <Badge tone="neutral">{st.delay}</Badge>
                      </div>
                      <p className="mt-2 text-[0.8rem] leading-snug">{st.message}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
        <Panel title="Bitácora de mensajes simulados" className="h-fit xl:sticky xl:top-28">
          <ul className="-my-2 max-h-[70vh] divide-y divide-line overflow-y-auto">
            {s.notifications.slice(0, 40).map((n) => (
              <li key={n.id} className="py-3">
                <div className="flex items-center gap-2 text-xs text-ink-soft">
                  <ChannelIcon c={n.channel} />
                  <span>{n.audience === "cliente" ? (n.clientId ? clientName(s, n.clientId) : "Clientes") : "Equipo"}</span>
                  <span className="ml-auto">{relativeTime(n.at, now)}</span>
                </div>
                <p className="mt-1 text-sm font-semibold">{n.title}</p>
                <p className="text-xs text-ink-soft">{n.body}</p>
                {n.flow ? <p className="mt-1 text-[0.65rem] text-olive">{n.flow}</p> : null}
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
