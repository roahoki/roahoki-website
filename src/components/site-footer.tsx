import { GITHUB_URL, INSTAGRAM_URL, LINKEDIN_URL } from "@/lib/profile";

const LINKS = [
  { label: "instagram", href: INSTAGRAM_URL },
  { label: "github", href: GITHUB_URL },
  { label: "linkedin", href: LINKEDIN_URL },
] as const;

/**
 * Footer del sitio con la marca nueva: la firma a la izquierda y los perfiles
 * a la derecha. El `:)` va en el color del acento, como en el cierre de cada
 * entrada (brand book §5.2).
 *
 * Cada link mide 48 px de alto y llega hasta el de al lado: se toca con el
 * pulgar, y con 18 px había que apuntar (ley de Fitts).
 */
export function SiteFooter() {
  return (
    <footer>
      <div className="flex flex-wrap items-center justify-between gap-x-6 px-[var(--m,1rem)] py-3 md:py-4">
        <p className="whitespace-nowrap text-body text-ink">
          roahoki <span className="text-leaf">:)</span>
        </p>
        <ul className="-mx-2.5 flex md:-mx-3">
          {LINKS.map(({ label, href }) => (
            <li key={label}>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-12 items-center px-2.5 text-action text-leaf underline-offset-4 md:px-3 hover:underline focus-visible:underline"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
