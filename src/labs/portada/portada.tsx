import type { ReactNode } from "react";
import { links } from "./content";
import { Cursor } from "./cursor";

type PortadaProps = {
  /** Lo que va al centro: roki, en la versión que se esté probando. */
  center: ReactNode;
};

/**
 * Una sola pantalla: roki al centro y los links en los bordes, sobre negro.
 * Sin color: al apuntar un link, los demás se apagan (en `styles.css`, sin
 * JavaScript). Con el dedo, un toque entra directo.
 */
export function Portada({ center }: PortadaProps) {
  return (
    <main className="portada">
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
            {...(link.external ? { target: "_blank", rel: "noreferrer" } : {})}
          >
            {link.label}
          </a>
        ))}
      </nav>

      <Cursor />
    </main>
  );
}
