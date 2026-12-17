"use client";

import { stores } from "./content";
import { useStore } from "./store-context";
import { statusParts, storeStatus } from "./time";

/** Las dos ventanas en una línea cada una: ¿está abierta y hasta cuándo? */
export function CoverStatus() {
  const { moment } = useStore();
  return (
    <ul className="lv-cover__status" aria-label="los locales hoy">
      {stores.map((store) => {
        const status = moment ? storeStatus(store, moment) : null;
        const parts = status ? statusParts(status) : null;
        return (
          <li key={store.slug}>
            <span className="lv-cover__store">{store.name}</span>
            <span
              className={`lv-dot ${status?.open ? "is-open" : ""}`}
              aria-hidden="true"
            />
            <span>{parts ? `${parts.headline} ${parts.detail}` : "…"}</span>
          </li>
        );
      })}
    </ul>
  );
}
