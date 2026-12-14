"use client";

import { type MouseEvent, type PointerEvent, useRef, useState } from "react";
import { LogoMark } from "@/components/brand/logo-mark";
import { links, type PortadaLink, restShot, type Shot } from "./content";
import { Cursor } from "./cursor";

type PortadaProps = {
  /** Viene del servidor para que el año no dependa del reloj del visitante. */
  year: number;
};

/**
 * Una sola pantalla: la foto lo llena todo y los links quedan en los bordes.
 * Apuntar a un link muestra su foto, como un adelanto de adónde lleva.
 *
 * Con mouse, la foto cambia al pasar. Con el dedo no hay hover: el primer toque
 * muestra la foto y el segundo entra.
 */
export function Portada({ year }: PortadaProps) {
  const [active, setActive] = useState<string | null>(null);
  const [armed, setArmed] = useState<string | null>(null);
  const lastPointer = useRef<string>("mouse");

  function reset() {
    setActive(null);
    setArmed(null);
  }

  function handlePointerEnter(event: PointerEvent, id: string) {
    if (event.pointerType === "mouse") setActive(id);
  }

  function handlePointerLeave(event: PointerEvent) {
    if (event.pointerType === "mouse") setActive(null);
  }

  function handleClick(event: MouseEvent, link: PortadaLink) {
    if (lastPointer.current !== "touch" || armed === link.id) return;
    event.preventDefault();
    setActive(link.id);
    setArmed(link.id);
  }

  return (
    <main
      className="portada"
      onPointerDown={(event) => {
        lastPointer.current = event.pointerType;
        // Tocar la foto (fuera de un link) vuelve a la de reposo.
        if (!(event.target as Element).closest("a")) reset();
      }}
    >
      <div className="portada-shots" aria-hidden="true">
        <ShotImage shot={restShot} visible={active === null} priority />
        {links.map((link) => (
          <ShotImage
            key={link.id}
            shot={link.shot}
            visible={active === link.id}
          />
        ))}
      </div>

      <h1 className="portada-logo">
        <a href="/portada" aria-label="roahoki">
          <LogoMark size={30} />
          <span>roahoki</span>
        </a>
      </h1>

      <nav aria-label="Secciones" className="portada-nav">
        {links.map((link) => (
          <a
            key={link.id}
            href={link.href}
            className="portada-link"
            data-spot={link.spot}
            data-active={active === link.id || undefined}
            {...(link.external && !link.href.startsWith("mailto:")
              ? { target: "_blank", rel: "noreferrer" }
              : {})}
            onPointerEnter={(event) => handlePointerEnter(event, link.id)}
            onPointerLeave={handlePointerLeave}
            onFocus={() => setActive(link.id)}
            onBlur={() => setActive(null)}
            onClick={(event) => handleClick(event, link)}
          >
            {link.label}
          </a>
        ))}
      </nav>

      <p className="portada-year">© {year}</p>

      <Cursor />
    </main>
  );
}

function ShotImage({
  shot,
  visible,
  priority = false,
}: {
  shot: Shot;
  visible: boolean;
  priority?: boolean;
}) {
  return (
    <picture className="portada-shot" data-visible={visible || undefined}>
      <source media="(max-width: 767px)" srcSet={shot.mobile} />
      {/* Sin next/image: `<picture>` deja dar otro encuadre (vertical) al
          celular, y las fotos se cambian a mano en `public/labs/portada/`. */}
      <img
        src={shot.desktop}
        alt={shot.alt}
        decoding="async"
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "low"}
      />
    </picture>
  );
}
