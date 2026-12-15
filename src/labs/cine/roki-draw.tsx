import {
  MARK_PATHS,
  MARK_VIEWBOX,
  viewBoxAttr,
} from "@/components/brand/paths";

const [HEAD, SHOULDER, EYE] = MARK_PATHS;

/**
 * roki dibujándose en la pantalla: el hombro, la cabeza y el ojo, uno tras
 * otro, y después parpadea cada tanto. Es CSS puro (`pathLength` y el
 * `stroke-dashoffset`): con movimiento reducido se ve entero y quieto.
 */
export function RokiDraw() {
  return (
    <svg
      className="cine-roki"
      viewBox={viewBoxAttr(MARK_VIEWBOX)}
      fill="none"
      stroke="currentColor"
      strokeWidth={16}
      strokeLinecap="round"
      strokeLinejoin="round"
      role="img"
      aria-label="roki dibujándose"
    >
      <path data-part="shoulder" d={SHOULDER} pathLength={1} />
      <path data-part="head" d={HEAD} pathLength={1} />
      <path data-part="eye" d={EYE} pathLength={1} />
    </svg>
  );
}
