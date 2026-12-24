import Link from "next/link";
import { HandwrittenLogo } from "@/components/home/intro";

/** Las secciones del sitio. Una sección nueva se agrega acá. */
const SECTIONS = [
  { label: "Experimentos", href: "/experimentos" },
  { label: "Logbook", href: "/logbook" },
  { label: "Sobre mí", href: "/#sobre-mi" },
] as const;

/**
 * El header de las páginas interiores: el logo, que vuelve al inicio, y las
 * otras secciones. `current` es la que se está mirando y no se repite; en una
 * nota se omite, porque desde ella el listado sí es otro lugar.
 */
export function NotebookHeader({
  current,
}: {
  current?: (typeof SECTIONS)[number]["href"];
}) {
  return (
    <header className="nb-header">
      <Link href="/" aria-label="roahoki">
        <HandwrittenLogo />
      </Link>
      <nav aria-label="Secciones">
        <ul>
          {SECTIONS.filter((section) => section.href !== current).map(
            ({ label, href }) => (
              <li key={href}>
                {/* Ancla del inicio: con un <a> el navegador baja hasta ella. */}
                {href.includes("#") ? (
                  <a href={href}>{label}</a>
                ) : (
                  <Link href={href}>{label}</Link>
                )}
              </li>
            ),
          )}
        </ul>
      </nav>
    </header>
  );
}
