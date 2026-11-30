"use client";

import { useCallback, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { createSeed, DATA_VERSION, extendSchedule } from "./seed";
import type { ActionResult, DemoState } from "./types";

const STORAGE_KEY = "kanu-os-demo";
/** Si los datos tienen más de estos días, se regeneran para que la demo luzca actual. */
const MAX_AGE_DAYS = 30;

let current: DemoState | null = null;
const listeners = new Set<() => void>();

function read(): DemoState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DemoState;
      const ageDays = (Date.now() - new Date(parsed.seededAt).getTime()) / 864e5;
      if (parsed.version === DATA_VERSION && ageDays < MAX_AGE_DAYS) return extendSchedule(parsed);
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
    current = createSeed();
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

/**
 * Ejecuta una operación del motor sobre el estado actual.
 * `notify` muestra un toast con el resultado (útil en el Back Office).
 */
export function useDemoAction() {
  return useCallback(<T,>(fn: Engine<T>, opts: { notify?: boolean } = {}): ActionResult<T> => {
    const before = demoStore.get();
    const { state, result } = fn(before);
    if (state !== before) demoStore.set(state);
    if (opts.notify) {
      if (result.ok) toast.success(result.message);
      else toast.error(result.message);
    }
    return result;
  }, []);
}

export function resetDemo() {
  demoStore.reset();
  toast.success("Datos de demostración restablecidos.");
}
