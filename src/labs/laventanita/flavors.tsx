"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import Image from "next/image";
import { useRef, useState } from "react";
import { DURATION, EASE } from "@/lib/motion/tokens";
import { SugarFreeIcon, VeganIcon } from "./brand";
import { type Flavor, flavorPhotos, stores } from "./content";
import { motionOk } from "./motion-ok";
import { useStore } from "./store-context";
import { groupWeek, statusLabel, storeStatus } from "./time";

gsap.registerPlugin(useGSAP);

function Tags({ flavor }: { flavor: Flavor }) {
  if (!flavor.tags) return null;
  return (
    <span className="lv-flavors__tags">
      {flavor.tags.includes("vegan") ? <VeganIcon className="lv-icon" /> : null}
      {flavor.tags.includes("sin azúcar") ? (
        <SugarFreeIcon className="lv-icon" />
      ) : null}
    </span>
  );
}

/**
 * Los sabores de hoy del local elegido, en letra grande como la lista de sus
 * historias. Arriba se elige el local; la barra de abajo cambia con él. Los
 * sabores con foto llevan una miniatura y al tocarlos se abre la foto.
 */
export function Flavors() {
  const { moment, store, setStore } = useStore();
  const status = moment ? storeStatus(store, moment) : null;
  const [open, setOpen] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!open || !motionOk()) return;
      gsap.from("[data-lv-flavor-photo]", {
        height: 0,
        opacity: 0,
        duration: DURATION.base,
        ease: EASE.enter,
      });
    },
    { scope: root, dependencies: [open] },
  );

  return (
    <div className="lv-flavors" ref={root}>
      <div className="lv-switch" role="tablist" aria-label="local">
        {stores.map((s) => (
          <button
            key={s.slug}
            type="button"
            role="tab"
            aria-selected={s.slug === store.slug}
            aria-controls="lv-flavor-list"
            onClick={() => {
              setStore(s.slug);
              setOpen(null);
            }}
          >
            {s.name}
          </button>
        ))}
      </div>

      <p className="lv-meta">
        {store.flavors.length} sabores hoy
        {status ? ` · ${statusLabel(status)}` : ""}
      </p>

      <p className="lv-flavors__legend lv-mono">
        <span>
          <VeganIcon className="lv-icon" /> vegano
        </span>
        <span>
          <SugarFreeIcon className="lv-icon" /> sin azúcar
        </span>
        <span>
          <span className="lv-flavors__dot" /> toca para ver
        </span>
      </p>

      <ul id="lv-flavor-list" className="lv-flavors__list" role="tabpanel">
        {store.flavors.map((flavor) => {
          const photo = flavorPhotos[flavor.name];
          if (!photo) {
            return (
              <li key={flavor.name}>
                <span className="lv-flavors__row">
                  <span className="lv-flavors__name">
                    {flavor.name}
                    <Tags flavor={flavor} />
                  </span>
                </span>
              </li>
            );
          }
          const isOpen = open === flavor.name;
          return (
            <li key={flavor.name} className={isOpen ? "is-open" : undefined}>
              <button
                type="button"
                className="lv-flavors__row"
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? null : flavor.name)}
              >
                <span className="lv-flavors__name">
                  {flavor.name}
                  <Tags flavor={flavor} />
                </span>
                <span className="lv-flavors__thumb" aria-hidden="true">
                  <Image src={photo.thumb} alt="" width={64} height={64} />
                </span>
              </button>
              {isOpen ? (
                <div className="lv-flavors__photo" data-lv-flavor-photo>
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    width={960}
                    height={480}
                    sizes="(max-width: 480px) 92vw, 444px"
                  />
                </div>
              ) : null}
            </li>
          );
        })}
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
