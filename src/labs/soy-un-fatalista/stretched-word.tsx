/**
 * Una palabra que llena exactamente su caja, aplastada o estirada, como la
 * tipografía de sofaknows.com (ver project-guide/inspo/sofaknows.com.md).
 *
 * Es texto SVG: `textLength` lo ajusta al ancho del `viewBox` y
 * `preserveAspectRatio="none"` estira el `viewBox` a la caja que le dé el CSS.
 * Así una palabra corta queda con letras anchas y una larga con letras
 * angostas, sin medir nada en JavaScript. Es decorativa: el texto accesible
 * va aparte.
 */
export function StretchedWord({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 1000 100"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <text
        className="suf-word"
        x="0"
        y="100"
        textLength="1000"
        lengthAdjust="spacingAndGlyphs"
      >
        {text}
      </text>
    </svg>
  );
}
