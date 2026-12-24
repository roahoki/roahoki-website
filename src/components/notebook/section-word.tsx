import { SharedElement } from "@/components/motion/shared-element";
import { sectionWordName } from "@/lib/motion/shared-names";

/**
 * El nombre de una sección. Es la misma palabra en el menú del inicio y en el
 * título de su página: al entrar, la que se tocó crece hasta ser el título. En el
 * header no viaja: ahí se usa todo el tiempo y dos palabras cruzándose estorban.
 */
export function SectionWord({
  href,
  children,
}: {
  href: string;
  children: string;
}) {
  return (
    <SharedElement name={sectionWordName(href)} kind="word">
      {/* Del ancho del texto y no del título entero: es lo que viaja. */}
      <span className="nb-word">{children}</span>
    </SharedElement>
  );
}
