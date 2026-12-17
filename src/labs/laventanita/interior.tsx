import { useId } from "react";

/**
 * Lo que se ve por la ventana abierta: el muro de azulejos blancos, la lámpara,
 * una planta y los barquillos sobre el mesón azul. Dibujado y no fotografiado
 * para que la luz de cada hora lo tiña entero (las variables `--lv-room-*`
 * cambian con `data-light` en el muro).
 */
export function Interior() {
  // Hay una ventana por local: cada dibujo lleva sus propios ids.
  // Sin los signos que React pone en el id: dentro de `url(#…)` no se leen bien.
  const id = `lv${useId().replace(/[^\w-]/g, "")}`;
  const subway = `${id}-subway`;
  const counter = `${id}-counter`;
  const glow = `${id}-glow`;
  return (
    <svg
      className="lv-interior"
      viewBox="0 0 120 150"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      <defs>
        <pattern
          id={subway}
          width="12"
          height="6"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M0 6h12M0 0v3M6 3v3"
            stroke="var(--lv-room-grout)"
            strokeWidth="0.5"
            fill="none"
          />
        </pattern>
        <pattern
          id={counter}
          width="8"
          height="8"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M8 0v8M0 8h8"
            stroke="rgba(255,255,255,0.55)"
            strokeWidth="0.5"
            fill="none"
          />
        </pattern>
        <radialGradient id={glow}>
          <stop offset="0" stopColor="var(--lv-bulb)" stopOpacity="0.9" />
          <stop offset="1" stopColor="var(--lv-bulb)" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="120" height="150" fill="var(--lv-room-wall)" />
      <rect width="120" height="100" fill={`url(#${subway})`} />

      {/* La lámpara colgando, con su halo. */}
      <circle
        cx="60"
        cy="46"
        r="38"
        fill={`url(#${glow})`}
        style={{ opacity: "var(--lv-room-glow)" }}
      />
      <path d="M60 0v34" stroke="#1d1d24" strokeWidth="0.7" />
      <path d="M49 44q11-14 22 0z" fill="var(--lv-cobalt)" />
      <circle cx="60" cy="45" r="2.6" fill="var(--lv-bulb)" />

      {/* Repisa con planta. */}
      <rect x="10" y="66" width="34" height="2" fill="#8a6a48" />
      <rect x="20" y="57" width="10" height="9" rx="1" fill="#fff" />
      <g fill="#2f7a4a">
        <ellipse cx="22" cy="52" rx="3" ry="6" transform="rotate(-30 22 52)" />
        <ellipse cx="27" cy="50" rx="3" ry="7" transform="rotate(20 27 50)" />
        <ellipse cx="25" cy="47" rx="2.5" ry="6" />
      </g>

      {/* Los barquillos en su frasco, sobre el mesón. */}
      <g fill="#d9a35b">
        <path d="M80 98l2.5-14 2.5 14z" />
        <path d="M84 98l2.5-16 2.5 16z" />
        <path d="M88 98l2.5-13 2.5 13z" />
      </g>
      <rect
        x="78"
        y="88"
        width="16"
        height="11"
        rx="1.5"
        fill="rgba(255,255,255,0.45)"
      />

      {/* El mesón de azulejos azules. */}
      <rect y="99" width="120" height="3" fill="#e9edf8" />
      <rect y="102" width="120" height="48" fill="var(--lv-cobalt)" />
      <rect y="102" width="120" height="48" fill={`url(#${counter})`} />
    </svg>
  );
}
