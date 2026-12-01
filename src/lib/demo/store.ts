"use client";

import { useCallback, useRef, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { createSeed, DATA_VERSION } from "./seed";
import type { ActionResult, DemoState, L10n, Lang } from "./types";

const STORAGE_KEY = "ih-studio-os-demo";

let current: DemoState | null = null;
const listeners = new Set<() => void>();

function read(): DemoState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DemoState;
      if (parsed.version === DATA_VERSION) return parsed;
    }
  } catch {
    // Almacenamiento no disponible (modo privado) o datos corruptos: se regenera.
  }
  const seed = createSeed();
  write(seed);
  return seed;
}

function write(state: DemoState) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Sin persistencia: la demo sigue funcionando en memoria.
  }
}

function emit() {
  for (const l of listeners) l();
}

export const demoStore = {
  get(): DemoState {
    if (!current) current = read();
    return current;
  },
  set(next: DemoState) {
    current = next;
    write(next);
    emit();
  },
  reset() {
    const prefs = current?.prefs;
    current = createSeed();
    if (prefs) current.prefs = prefs;
    write(current);
    emit();
  },
  subscribe(listener: () => void) {
    listeners.add(listener);
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY) return;
      try {
        current = e.newValue ? (JSON.parse(e.newValue) as DemoState) : createSeed();
        listener();
      } catch {
        /* ignorar */
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  },
};

/** Estado compartido. Devuelve null durante el render del servidor y la hidratación. */
export function useDemo(): DemoState | null {
  return useSyncExternalStore(demoStore.subscribe, demoStore.get, () => null);
}

type Engine<T> = (state: DemoState) => { state: DemoState; result: ActionResult<T> };

/** Ejecuta una operación del motor sobre el estado actual. `notify` muestra el resultado en un toast. */
export function useDemoAction() {
  return useCallback(<T,>(fn: Engine<T>, opts: { notify?: boolean; success?: string } = {}): ActionResult<T> => {
    const before = demoStore.get();
    const { state, result } = fn(before);
    if (state !== before) demoStore.set(state);
    if (opts.notify) {
      if (result.ok) toast.success(opts.success ?? result.message);
      else toast.error(result.message);
    }
    return result;
  }, []);
}

export function resetDemo() {
  demoStore.reset();
  toast.success("Demostración reiniciada · Demo reset");
}

const getLang = (): Lang => demoStore.get().prefs.lang;

/** Traducción en línea: tr("Shop", "Tienda"). El idioma vive en el estado compartido (persistido). */
export function useLang() {
  const lang = useSyncExternalStore(demoStore.subscribe, getLang, () => "en" as Lang);
  const tr = useCallback((en: string, es: string) => (lang === "es" ? es : en), [lang]);
  const l = useCallback((v: L10n) => v[lang], [lang]);
  return { lang, tr, l };
}

/**
 * Clave de idempotencia creada al primer envío (nunca durante el prerender).
 * Reintentos del mismo envío reutilizan la clave; `renew` la descarta tras un pedido exitoso.
 */
export function useIdempotencyKey(prefix: string) {
  const ref = useRef<string | null>(null);
  const get = useCallback(() => {
    ref.current ??= `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
    return ref.current;
  }, [prefix]);
  const renew = useCallback(() => {
    ref.current = null;
  }, []);
  return { get, renew };
}
