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

type IconProps = { className?: string };

// Íconos de línea, con el trazo redondo de los dibujos de su marca (el helado
// dentro del arco). Toman el color del texto.
const line = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

/** Los trazos de los íconos (en 24 × 24), compartidos con la imagen de la historia. */
export const ICON_PATHS = {
  vegan: ["M5 19c0-8.5 5.5-13.5 14-14 0 8.5-5 14-13 14", "M5 19 13.5 10.5"],
  sugarFree: [
    "M12 3.5 19.5 7.7v8.6L12 20.5l-7.5-4.2V7.7Z",
    "M4.5 7.7 12 12l7.5-4.3M12 12v8.5",
    "M3.5 20.5 20.5 3.5",
  ],
  check: ["M5 12.5 10 17.5 19.5 7"],
} as const;

/** Vegano: una hoja. */
export function VeganIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} role="img">
      <title>vegano</title>
      {ICON_PATHS.vegan.map((d) => (
        <path key={d} {...line} d={d} />
      ))}
    </svg>
  );
}

/** Sin azúcar: un terrón tachado. */
export function SugarFreeIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} role="img">
      <title>sin azúcar</title>
      {ICON_PATHS.sugarFree.map((d) => (
        <path key={d} {...line} d={d} />
      ))}
    </svg>
  );
}

/** El timbre de su tarjeta: un cono con la bola encima. */
export function ConeIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path {...line} d="M6.5 10.5a5.5 5.5 0 0 1 11 0" />
      <path {...line} d="M5.5 10.5h13" />
      <path {...line} d="M7 10.5 12 21l5-10.5" />
      <path {...line} d="M9 14.5 14.5 12M10.3 17.5l3.2-1.5" />
    </svg>
  );
}

export function InstagramIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <rect {...line} x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle {...line} cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" />
    </svg>
  );
}

export function CheckIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path {...line} strokeWidth={2.6} d={ICON_PATHS.check[0]} />
    </svg>
  );
}
