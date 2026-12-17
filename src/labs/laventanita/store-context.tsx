"use client";

import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import { type Store, stores } from "./content";
import { type Moment, santiagoNow, storeStatus, toMinutes } from "./time";

type StoreState = {
  /** La hora en Santiago; `null` hasta que la página llega al celular. */
  moment: Moment | null;
  store: Store;
  setStore: (slug: string) => void;
};

const StoreContext = createContext<StoreState | null>(null);

const DAYS = ["dom", "lun", "mar", "mie", "jue", "vie", "sab"];

// Para revisar la página a otra hora: `?hora=22:30&dia=vie`.
function overrideFromUrl(): Partial<Moment> {
  const params = new URLSearchParams(window.location.search);
  const hora = params.get("hora");
  const dia = DAYS.indexOf(params.get("dia") ?? "");
  return {
    ...(hora && /^\d{1,2}:\d{2}$/.test(hora)
      ? { minutes: toMinutes(hora) }
      : {}),
    ...(dia >= 0 ? { day: dia } : {}),
  };
}

/**
 * El local que uno está mirando y la hora. La barra de abajo, la lista de
 * sabores y el estado de la portada leen de acá, así siempre hablan del mismo
 * local. Al llegar se elige el primero que esté abierto.
 */
export function StoreProvider({ children }: { children: ReactNode }) {
  const [moment, setMoment] = useState<Moment | null>(null);
  const [slug, setSlug] = useState(stores[0].slug);

  useEffect(() => {
    const override = overrideFromUrl();
    const tick = () => setMoment({ ...santiagoNow(), ...override });
    tick();
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, []);

  // Solo la primera vez: después manda lo que elija el visitante.
  const [picked, setPicked] = useState(false);
  useEffect(() => {
    if (!moment || picked) return;
    setPicked(true);
    const open = stores.find((s) => storeStatus(s, moment).open);
    if (open) setSlug(open.slug);
  }, [moment, picked]);

  const store = stores.find((s) => s.slug === slug) ?? stores[0];

  return (
    <StoreContext.Provider value={{ moment, store, setStore: setSlug }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreState {
  const value = useContext(StoreContext);
  if (!value) throw new Error("useStore va dentro de <StoreProvider>");
  return value;
}
