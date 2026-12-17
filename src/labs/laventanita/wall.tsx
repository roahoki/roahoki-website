"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useCallback, useEffect, useRef, useState } from "react";
import { DURATION, EASE } from "@/lib/motion/tokens";
import { type Store, stores } from "./content";
import { Interior } from "./interior";
import { LightControl } from "./light-control";
import { motionOk } from "./motion";
import { Peek } from "./peek";
import {
  type Light,
  lightAt,
  type Moment,
  type Status,
  santiagoNow,
  statusParts,
  storeStatus,
} from "./time";

gsap.registerPlugin(useGSAP);

const LIGHTS: Light[] = ["morning", "afternoon", "dusk", "night"];

// La hora solo se sabe en el celular del visitante: el servidor dibuja las
// cortinas abajo y, al llegar, se suben las de los locales abiertos.
function useSantiagoNow(): Moment | null {
  const [now, setNow] = useState<Moment | null>(null);
  useEffect(() => {
    const tick = () => setNow(santiagoNow());
    tick();
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, []);
  return now;
}

function useDevTools(): boolean {
  const [dev, setDev] = useState(false);
  useEffect(() => {
    setDev(
      process.env.NODE_ENV !== "production" ||
        new URLSearchParams(window.location.search).has("dev"),
    );
  }, []);
  return dev;
}

function StoreWindow({
  store,
  index,
  status,
  onPeek,
}: {
  store: Store;
  index: number;
  status: Status | null;
  onPeek: (opening: HTMLElement) => void;
}) {
  const opening = useRef<HTMLSpanElement>(null);
  const shutter = useRef<HTMLSpanElement>(null);
  const isOpen = status?.open ?? false;
  const arrived = useRef(false);

  // La cortina sube o baja cada vez que cambia el estado. La primera vez es la
  // apertura del local: más lenta, una ventana después de la otra.
  useGSAP(
    () => {
      if (!status) return;
      const first = !arrived.current;
      arrived.current = true;
      gsap.to(shutter.current, {
        yPercent: isOpen ? -100 : 0,
        duration: motionOk()
          ? first
            ? DURATION.long * 1.4
            : DURATION.base
          : 0,
        delay: motionOk() && first ? 0.3 + index * 0.25 : 0,
        ease: isOpen ? EASE.stroke : "power2.in",
      });
    },
    { dependencies: [isOpen, status === null] },
  );

  const sugarFree = store.flavors.filter((f) =>
    f.tags?.includes("sin azúcar"),
  ).length;

  return (
    <button
      type="button"
      className={`lv-store lv-store--${store.shape}`}
      aria-haspopup="dialog"
      onClick={() => opening.current && onPeek(opening.current)}
    >
      <span className="lv-window">
        <span className="lv-window__box" aria-hidden="true" />
        <span
          ref={opening}
          className={`lv-window__opening ${isOpen ? "is-lit" : ""}`}
        >
          <Interior />
          <span ref={shutter} className="lv-shutter" aria-hidden="true">
            <span className="lv-shutter__logo">LaVentanita</span>
            {status && !status.open ? (
              <span className="lv-shutter__note">
                volvemos {status.when} a las {status.opensAt}
              </span>
            ) : null}
          </span>
        </span>
        <span className="lv-window__sill" aria-hidden="true" />
      </span>
      <span className="lv-plate">
        <span className="lv-plate__name">
          <span aria-hidden="true">🪟</span> {store.name}
        </span>
        {status ? (
          <span className="lv-plate__status">
            <span
              className={`lv-status ${status.open ? "is-open" : "is-closed"}`}
            >
              {statusParts(status).headline}
            </span>
            <span className="lv-plate__detail">
              {statusParts(status).detail}
            </span>
          </span>
        ) : (
          <span className="lv-plate__status">
            <span className="lv-status is-unknown">mirando la hora</span>
            <span className="lv-plate__detail">&nbsp;</span>
          </span>
        )}
        <span className="lv-plate__count">
          {store.flavors.length} sabores hoy
          {sugarFree ? `, ${sugarFree} sin azúcar` : ""}
        </span>
        <span className="lv-plate__cta" aria-hidden="true">
          asómate →
        </span>
      </span>
    </button>
  );
}

/**
 * El muro con las dos ventanas. El estado de cada local se ve sin leer: la
 * cortina está arriba o abajo según la hora en Santiago, y la luz del muro
 * cambia con el día. Tocar una ventana es asomarse a sus sabores.
 */
export function Wall() {
  const now = useSantiagoNow();
  const dev = useDevTools();
  const [override, setOverride] = useState<Moment | null>(null);
  const moment = override ?? now;
  const light: Light = moment ? lightAt(moment.minutes) : "afternoon";

  const root = useRef<HTMLElement>(null);
  const [peekSlug, setPeekSlug] = useState<string | null>(null);
  const origin = useRef<HTMLElement | null>(null);

  useGSAP(
    () => {
      for (const layer of gsap.utils.toArray<HTMLElement>(
        "[data-lv-light]",
        root.current,
      )) {
        gsap.to(layer, {
          opacity: layer.dataset.lvLight === light ? 1 : 0,
          duration: motionOk() ? DURATION.long * 1.5 : 0,
          ease: EASE.stroke,
        });
      }
    },
    { scope: root, dependencies: [light] },
  );

  // Asomarse deja una marca en el historial (#barrio-italia): el gesto de
  // volver del celular cierra la vista en vez de salir de la página, y el link
  // sirve para mandar directo a los sabores de un local.
  useEffect(() => {
    const sync = () => {
      const slug = window.location.hash.slice(1);
      setPeekSlug(stores.some((s) => s.slug === slug) ? slug : null);
    };
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  const openPeek = (slug: string, opening: HTMLElement) => {
    origin.current = opening;
    window.history.pushState({ lvPeek: slug }, "", `#${slug}`);
    setPeekSlug(slug);
  };

  const closePeek = useCallback(() => {
    const button = origin.current?.closest("button");
    if (window.history.state?.lvPeek) window.history.back();
    else {
      window.history.replaceState(
        null,
        "",
        window.location.pathname + window.location.search,
      );
      setPeekSlug(null);
    }
    origin.current = null;
    button?.focus({ preventScroll: true });
  }, []);

  const peekStore = stores.find((s) => s.slug === peekSlug);

  return (
    <>
      <section
        ref={root}
        className="lv-wall"
        data-light={light}
        aria-label="los locales"
      >
        {LIGHTS.map((l) => (
          <span
            key={l}
            className={`lv-light lv-light--${l}`}
            data-lv-light={l}
            aria-hidden="true"
          />
        ))}
        <div className="lv-facade">
          {stores.map((store, i) => (
            <StoreWindow
              key={store.slug}
              store={store}
              index={i}
              status={moment ? storeStatus(store, moment) : null}
              onPeek={(opening) => openPeek(store.slug, opening)}
            />
          ))}
        </div>
        <p className="lv-wall__hint">toca una ventana para ver sus sabores</p>
      </section>

      {peekStore ? (
        <Peek
          key={peekStore.slug}
          store={peekStore}
          status={moment ? storeStatus(peekStore, moment) : null}
          moment={moment}
          origin={origin.current}
          onClose={closePeek}
        />
      ) : null}

      {dev ? (
        <LightControl
          moment={moment}
          overridden={override !== null}
          onChange={setOverride}
          onReset={() => setOverride(null)}
        />
      ) : null}
    </>
  );
}
