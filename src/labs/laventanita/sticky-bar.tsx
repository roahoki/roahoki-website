"use client";

import { stores } from "./content";
import { useStore } from "./store-context";
import { statusLabel, storeStatus } from "./time";

function mapsUrl(query: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

/**
 * La barra fija de abajo: responde la pregunta del antojo sin bajar. Habla del
 * local que uno está mirando; tocar el nombre cambia al otro.
 */
export function StickyBar() {
  const { moment, store, setStore } = useStore();
  const status = moment ? storeStatus(store, moment) : null;
  const other = stores.find((s) => s.slug !== store.slug) ?? store;

  return (
    <nav className="lv-bar" aria-label="cómo llegar">
      <button
        type="button"
        className="lv-bar__store"
        onClick={() => setStore(other.slug)}
        aria-label={`${store.name}, cambiar a ${other.name}`}
      >
        <span className="lv-bar__name">
          {store.name} <span aria-hidden="true">⇄</span>
        </span>
        <span className="lv-bar__status">
          <span
            className={`lv-dot ${status?.open ? "is-open" : ""}`}
            aria-hidden="true"
          />
          {status ? statusLabel(status) : "…"}
        </span>
      </button>
      <a
        className="lv-bar__go"
        href={mapsUrl(store.mapsQuery)}
        target="_blank"
        rel="noreferrer"
      >
        cómo llegar
      </a>
    </nav>
  );
}
