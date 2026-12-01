"use client";

import { useCallback, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { createSeed, isStale } from "./seed";
import type { ActionResult, DemoState } from "./types";

const STORAGE_KEY = "stationary-studio-os-demo";

let current: DemoState | null = null;
const listeners = new Set<() => void>();

function read(): DemoState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DemoState;
      if (!isStale(parsed)) return parsed;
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
    const portal = current?.portalClientId ?? null;
    current = { ...createSeed(), portalClientId: portal };
    write(current);
    emit();
  },
  subscribe(listener: () => void) {
    listeners.add(listener);
    // Sincroniza pestañas: portal en una, Back Office en otra.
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

type Engine<T> = (state: DemoState, now: Date) => { state: DemoState; result: ActionResult<T> };

/**
 * Ejecuta una operación del motor sobre el estado actual.
 * `notify` muestra un aviso con el resultado.
 */
export function useAction() {
  return useCallback(<T,>(fn: Engine<T>, opts: { notify?: boolean | "error" } = {}): ActionResult<T> => {
    const before = demoStore.get();
    const { state, result } = fn(before, new Date());
    if (state !== before) demoStore.set(state);
    if (opts.notify === true || (opts.notify === "error" && !result.ok)) {
      if (result.ok) toast.success(result.message);
      else toast.error(result.message);
    }
    return result;
  }, []);
}

export function resetDemo() {
  demoStore.reset();
  toast.success("Demostración restablecida con datos de ejemplo.");
}
