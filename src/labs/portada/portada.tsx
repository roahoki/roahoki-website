"use client";

import Image from "next/image";
import {
  type FocusEvent,
  type PointerEvent,
  type ReactNode,
  useState,
} from "react";
import { links, type Shot } from "./content";
import { Cursor } from "./cursor";

type PortadaProps = {
  /** Lo que va al centro: roki, en la versión que se esté probando. */
  center: ReactNode;
};

/**
 * Una sola pantalla: roki al centro y los links en los bordes, sobre negro.
 * Apuntar a un link muestra una captura de adónde lleva, como un adelanto.
 *
 * El adelanto es solo con mouse (o con el foco del teclado). Con el dedo no hay
 * hover que adelantar: un toque entra directo.
 */
export function Portada({ center }: PortadaProps) {
  const [active, setActive] = useState<string | null>(null);

  function handlePointerEnter(event: PointerEvent, id: string) {
    if (event.pointerType === "mouse") setActive(id);
  }

  function handlePointerLeave(event: PointerEvent) {
    if (event.pointerType === "mouse") setActive(null);
  }

  // Un toque también enfoca el link: solo el foco del teclado adelanta.
  function handleFocus(event: FocusEvent, id: string) {
    if (event.currentTarget.matches(":focus-visible")) setActive(id);
  }

  return (
    <main className="portada">
      <div className="portada-shots" aria-hidden="true">
        {links.map(
          (link) =>
            link.shot && (
              <ShotImage
                key={link.id}
                shot={link.shot}
                visible={active === link.id}
              />
            ),
        )}
      </div>

      {/* El nombre no se ve: lo dice roki al centro. Queda para lectores de
          pantalla y buscadores. */}
      <h1 className="portada-sr-only">roahoki</h1>

      {center}

      <nav aria-label="Secciones" className="portada-nav">
        {links.map((link) => (
          <a
            key={link.id}
            href={link.href}
            className="portada-link"
            data-spot={link.spot}
            data-active={active === link.id || undefined}
            {...(link.external ? { target: "_blank", rel: "noreferrer" } : {})}
            onPointerEnter={(event) => handlePointerEnter(event, link.id)}
            onPointerLeave={handlePointerLeave}
            onFocus={(event) => handleFocus(event, link.id)}
            onBlur={() => setActive(null)}
          >
            {link.label}
          </a>
        ))}
      </nav>

      <Cursor />
    </main>
  );
}

function ShotImage({ shot, visible }: { shot: Shot; visible: boolean }) {
  return (
    <div className="portada-shot" data-visible={visible || undefined}>
      {/* Lazy: en el celular el contenedor está oculto y no se cargan. */}
      <Image src={shot.src} alt={shot.alt} fill sizes="100vw" />
    </div>
  );
}
