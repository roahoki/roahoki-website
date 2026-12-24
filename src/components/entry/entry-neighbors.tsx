import Link from "next/link";
import type { EntryNeighbor } from "@/lib/logbook/queries";

/** Alto de un dedo: la etiqueta y el título son un solo link (ley de Fitts). */
const cellClass = "flex min-h-12 flex-col justify-center gap-1.5 py-2";
const titleClass =
  "text-entry-meta text-leaf underline-offset-4 group-hover:underline group-focus-visible:underline";

/**
 * La navegación al pie de una entrada: anterior, el logbook y siguiente
 * (brand book §7.4). En móvil se apila; en escritorio son tres columnas, con
 * la del medio centrada y la de la derecha alineada a la derecha.
 */
export function EntryNeighbors({
  previous,
  next,
}: {
  previous: EntryNeighbor | undefined;
  next: EntryNeighbor | undefined;
}) {
  return (
    <nav
      aria-label="otras entradas"
      className="grid grid-cols-1 gap-1 border-t border-rule pt-4 md:grid-cols-3 md:gap-6"
    >
      <Neighbor label="anterior" entry={previous} missing="es la primera" />
      <Link href="/logbook" className={`group ${cellClass} md:items-center`}>
        <span className="text-card-meta text-faded">todo</span>
        <span className={titleClass}>logbook</span>
      </Link>
      <Neighbor
        label="siguiente"
        entry={next}
        missing="es la más nueva"
        className="md:items-end md:text-right"
      />
    </nav>
  );
}

function Neighbor({
  label,
  entry,
  missing,
  className = "",
}: {
  label: string;
  entry: EntryNeighbor | undefined;
  missing: string;
  className?: string;
}) {
  const labelText = <span className="text-card-meta text-faded">{label}</span>;
  if (!entry) {
    return (
      <div className={`${cellClass} ${className}`}>
        {labelText}
        <span className="text-entry-meta text-faded">{missing}</span>
      </div>
    );
  }
  return (
    <Link
      href={`/logbook/${entry.slug}`}
      className={`group ${cellClass} ${className}`}
    >
      {labelText}
      <span className={titleClass}>
        #{entry.number} {entry.title}
      </span>
    </Link>
  );
}
