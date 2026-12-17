"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { DURATION, EASE } from "@/lib/motion/tokens";
import { SugarFreeIcon, VeganIcon } from "./brand";
import { type Flavor, flavorPhotos, type Photo, stores } from "./content";
import { motionOk } from "./motion-ok";
import { useStore } from "./store-context";
import { groupWeek, statusLabel, storeStatus } from "./time";
import { publishedTime, todayFlavors, usePublished } from "./today";

gsap.registerPlugin(useGSAP);

/** Una fila: el nombre y tres columnas fijas (vegano, sin azúcar, foto), así todo queda alineado. */
function Row({ flavor, photo }: { flavor: Flavor; photo?: Photo }) {
  return (
    <>
      <span className="lv-flavor__name">{flavor.name}</span>
      <span className="lv-flavor__slot">
        {flavor.tags?.includes("vegan") ? (
          <VeganIcon className="lv-flavor__icon" />
        ) : null}
      </span>
      <span className="lv-flavor__slot">
        {flavor.tags?.includes("sin azúcar") ? (
          <SugarFreeIcon className="lv-flavor__icon" />
        ) : null}
      </span>
      <span className="lv-flavor__slot lv-flavor__slot--thumb">
        {photo ? (
          <span className="lv-flavor__thumb">
            <Image src={photo.thumb} alt="" width={64} height={64} />
          </span>
        ) : null}
      </span>
    </>
  );
}

/** La foto del sabor, en una hoja que sube desde abajo, sin mover la lista. */
function FlavorSheet({
  flavor,
  photo,
  onClose,
}: {
  flavor: Flavor;
  photo: Photo;
  onClose: () => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const close = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    close.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useGSAP(
    () => {
      if (!motionOk()) return;
      gsap.from("[data-lv-backdrop]", { opacity: 0, duration: DURATION.base });
      gsap.from("[data-lv-sheet]", {
        yPercent: 100,
        duration: DURATION.base,
        ease: EASE.enter,
      });
    },
    { scope: root },
  );

  return (
    <div className="lv-sheet" ref={root}>
      <button
        type="button"
        className="lv-sheet__backdrop"
        data-lv-backdrop
        aria-label="cerrar la foto"
        tabIndex={-1}
        onClick={onClose}
      />
      <div
        className="lv-sheet__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="lv-sheet-title"
        data-lv-sheet
      >
        <Image
          src={photo.src}
          alt={photo.alt}
          width={960}
          height={480}
          sizes="(max-width: 480px) 100vw, 480px"
          className="lv-sheet__photo"
        />
        <div className="lv-sheet__body">
          <h3 id="lv-sheet-title" className="lv-sheet__name">
            {flavor.name}
          </h3>
          {flavor.tags ? (
            <p className="lv-mono lv-sheet__tags">
              {flavor.tags.includes("vegan") ? (
                <span>
                  <VeganIcon className="lv-flavor__icon" /> vegano
                </span>
              ) : null}
              {flavor.tags.includes("sin azúcar") ? (
                <span>
                  <SugarFreeIcon className="lv-flavor__icon" /> sin azúcar
                </span>
              ) : null}
            </p>
          ) : null}
          <button
            ref={close}
            type="button"
            className="lv-sheet__close"
            onClick={onClose}
          >
            cerrar
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Los sabores de hoy del local elegido: lo que publicó la Javi desde el panel
 * o, si no ha publicado, lo de sus historias. Arriba se elige el local; la
 * barra de abajo cambia con él. Los sabores con foto llevan una miniatura y al
 * tocarlos sube la foto.
 */
export function Flavors() {
  const { moment, store, setStore } = useStore();
  const published = usePublished();
  const status = moment ? storeStatus(store, moment) : null;
  const flavors = todayFlavors(store, published);
  const updated = published[store.slug]?.at;
  const [open, setOpen] = useState<string | null>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);

  const openFlavor = open ? flavors.find((f) => f.name === open) : undefined;
  const openPhoto = open ? flavorPhotos[open] : undefined;

  const closeSheet = () => {
    setOpen(null);
    trigger.current?.focus();
  };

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
        {flavors.length} sabores hoy
        {status ? ` · ${statusLabel(status)}` : ""}
        {updated ? (
          <span className="lv-meta__updated">
            actualizado hoy a las {publishedTime(updated)}
          </span>
        ) : null}
      </p>

      <ul id="lv-flavor-list" className="lv-flavors__list" role="tabpanel">
        {flavors.map((flavor) => {
          const photo = flavorPhotos[flavor.name];
          return (
            <li key={flavor.name}>
              {photo ? (
                <button
                  type="button"
                  className="lv-flavor"
                  aria-haspopup="dialog"
                  onClick={(event) => {
                    trigger.current = event.currentTarget;
                    setOpen(flavor.name);
                  }}
                >
                  <Row flavor={flavor} photo={photo} />
                </button>
              ) : (
                <span className="lv-flavor">
                  <Row flavor={flavor} />
                </span>
              )}
            </li>
          );
        })}
      </ul>

      <p className="lv-flavors__legend lv-mono">
        <span>
          <VeganIcon className="lv-flavor__icon" /> vegano
        </span>
        <span>
          <SugarFreeIcon className="lv-flavor__icon" /> sin azúcar
        </span>
        <span>con foto: tócalo</span>
      </p>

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

      {openFlavor && openPhoto ? (
        <FlavorSheet
          flavor={openFlavor}
          photo={openPhoto}
          onClose={closeSheet}
        />
      ) : null}
    </div>
  );
}
