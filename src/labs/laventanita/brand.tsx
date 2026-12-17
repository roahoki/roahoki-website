import type { CSSProperties } from "react";

/**
 * Su logo real, sacado de sus historias como máscara: toma el color del texto
 * que lo rodea (`currentColor`), así sirve en crema sobre azul y en azul sobre
 * crema.
 * TODO: reemplazar por el SVG original cuando ella lo comparta.
 */
export function Logo({ className }: { className?: string }) {
  return (
    <span
      role="img"
      aria-label="La Ventanita"
      className={className ? `lv-logo ${className}` : "lv-logo"}
    />
  );
}

/**
 * La estrella de sus posts, donde escriben el nombre de cada sabor. Las puntas
 * van redondeadas con un trazo del mismo color, como en sus diseños.
 */
export function Star({
  color,
  className,
  style,
}: {
  color: string;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      className={className}
      style={style}
    >
      <polygon
        points="50,6 62,38 96,39 69,60 79,93 50,74 21,93 31,60 4,39 38,38"
        fill={color}
        stroke={color}
        strokeWidth="7"
        strokeLinejoin="round"
      />
    </svg>
  );
}
