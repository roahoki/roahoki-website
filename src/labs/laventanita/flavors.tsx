"use client";

import { stores } from "./content";
import { useStore } from "./store-context";
import { groupWeek, statusLabel, storeStatus } from "./time";

/**
 * Los sabores de hoy del local elegido, en letra grande como la lista de sus
 * historias. Arriba se elige el local; la barra de abajo cambia con él.
 */
export function Flavors() {
  const { moment, store, setStore } = useStore();
  const status = moment ? storeStatus(store, moment) : null;

  return (
    <div className="lv-flavors">
      <div className="lv-switch" role="tablist" aria-label="local">
        {stores.map((s) => (
          <button
            key={s.slug}
            type="button"
            role="tab"
            aria-selected={s.slug === store.slug}
            aria-controls="lv-flavor-list"
            onClick={() => setStore(s.slug)}
          >
            {s.name}
          </button>
        ))}
      </div>

      <p className="lv-meta">
        {store.flavors.length} sabores hoy
        {status ? ` · ${statusLabel(status)}` : ""}
      </p>

      <ul id="lv-flavor-list" className="lv-flavors__list" role="tabpanel">
        {store.flavors.map((flavor) => (
          <li key={flavor.name}>
            {flavor.name}
            {flavor.tags ? (
              <span className="lv-flavors__tags">
                {flavor.tags.join(" · ")}
              </span>
            ) : null}
          </li>
        ))}
      </ul>

      <dl className="lv-hours">
        {groupWeek(store.week).map((row) => (
          <div
            key={row.days}
            className={
              moment && row.members.includes(moment.day)
                ? "is-today"
                : undefined
            }
          >
            <dt>{row.days}</dt>
            <dd>{row.time}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
