import { useEffect, useState } from "react";
import { type Flavor, moreFlavors, type Store, stores } from "./content";

// Lo que la Javi publica desde el panel: los sabores de hoy por local. En la
// maqueta vive en el celular (localStorage), así el panel y la página se
// hablan si se abren en el mismo teléfono. Con el sitio real iría a una base.

export type Published = { names: string[]; at: string };
export type PublishedByStore = Record<string, Published>;

const KEY = "laventanita:sabores";
/** Aviso entre componentes de la misma pestaña (el evento storage es entre pestañas). */
const EVENT = "laventanita:sabores";

/** Todos los sabores que tienen, sin repetir: los de los dos locales y los que no salieron hoy. */
export const catalog: Flavor[] = (() => {
  const seen = new Map<string, Flavor>();
  for (const flavor of [
    ...stores.flatMap((store) => store.flavors),
    ...moreFlavors,
  ]) {
    if (!seen.has(flavor.name)) seen.set(flavor.name, flavor);
  }
  return [...seen.values()];
})();

export function readPublished(): PublishedByStore {
  try {
    return JSON.parse(window.localStorage.getItem(KEY) ?? "{}");
  } catch {
    return {};
  }
}

export function publish(slug: string, names: string[], at = new Date()) {
  const next = {
    ...readPublished(),
    [slug]: { names, at: at.toISOString() },
  };
  window.localStorage.setItem(KEY, JSON.stringify(next));
  window.dispatchEvent(new Event(EVENT));
  return next;
}

/** Los sabores de hoy de un local: lo publicado o, si no hay, lo de sus historias. */
export function todayFlavors(
  store: Store,
  published: PublishedByStore,
): Flavor[] {
  const names = published[store.slug]?.names;
  if (!names) return store.flavors;
  return names
    .map((name) => catalog.find((flavor) => flavor.name === name))
    .filter((flavor): flavor is Flavor => Boolean(flavor));
}

/** Lo publicado, al día: cambia si el panel publica en otra pestaña o en esta. */
export function usePublished(): PublishedByStore {
  const [published, setPublished] = useState<PublishedByStore>({});

  useEffect(() => {
    const sync = () => setPublished(readPublished());
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener(EVENT, sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener(EVENT, sync);
    };
  }, []);

  return published;
}

const clock = new Intl.DateTimeFormat("es-CL", {
  timeZone: "America/Santiago",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** "15:42", la hora en Santiago en que se publicó. */
export function publishedTime(iso: string): string {
  return clock.format(new Date(iso));
}
