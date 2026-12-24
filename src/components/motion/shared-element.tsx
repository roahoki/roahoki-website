import * as React from "react";

/**
 * React solo trae `ViewTransition` en la versión que empaqueta Next. La de
 * `node_modules`, que es la que usan los tests, no: ahí se ve el hijo y ya.
 */
const ViewTransition: React.ExoticComponent<React.ViewTransitionProps> =
  React.ViewTransition ?? React.Fragment;

const HAS_VIEW_TRANSITION = "ViewTransition" in React;

/**
 * Algo que es lo mismo en dos páginas: al navegar, viaja de su lugar en una a
 * su lugar en la otra en vez de desaparecer y volver a aparecer (shared
 * element transition). En cada página puede haber uno solo con cada nombre.
 *
 * Si la otra página no lo tiene, no hace nada propio y se funde con el resto.
 * Las curvas están en `transitions.css`.
 */
export function SharedElement({
  name,
  kind,
  children,
}: {
  name: string;
  kind: "photo" | "word" | "header";
  children: React.ReactNode;
}) {
  if (!HAS_VIEW_TRANSITION) return children;
  return (
    <ViewTransition
      name={name}
      share={`vt-${kind}`}
      enter="auto"
      exit="auto"
      default="none"
    >
      {children}
    </ViewTransition>
  );
}
