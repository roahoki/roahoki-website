"use client";

import { stores } from "./content";
import { useStore } from "./store-context";
import { type Status, storeStatus } from "./time";

function mapsUrl(query: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

/** El estado en corto, para que quepa al lado de los dos botones. */
function shortStatus(status: Status) {
  // El punto rosa ya dice "abierta"; el texto dice hasta cuándo.
  if (status.open) return `hasta las ${status.closesAt}`;
  return status.when === "hoy"
    ? `abre a las ${status.opensAt}`
    : `abre mañana ${status.opensAt}`;
}

/**
 * La barra fija de abajo: responde la pregunta del antojo sin bajar. Habla del
 * local que uno está mirando (tocar el nombre cambia al otro) y lleva a sus
 * sabores de hoy o a cómo llegar.
 */
export function StickyBar() {
  const { moment, store, setStore } = useStore();
  const status = moment ? storeStatus(store, moment) : null;
  const other = stores.find((s) => s.slug !== store.slug) ?? store;

  return (
    <nav className="lv-bar" aria-label="atajos">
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
          {status ? shortStatus(status) : "…"}
        </span>
      </button>
      <a className="lv-bar__flavors" href="#sabores">
        sabores
      </a>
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
