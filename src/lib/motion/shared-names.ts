/**
 * Los nombres de lo que viaja entre páginas. Viven juntos porque cada uno se
 * usa en dos lugares: si no coinciden, no hay transición y nada avisa.
 */

/**
 * El header de las páginas interiores. No se mueve: está para que React arme la
 * transición también cuando entre dos páginas no viaja nada más.
 */
export const HEADER_NAME = "header";

/** La palabra del menú del inicio, que crece hasta ser el título de su página. */
export function sectionWordName(href: string): string {
  return `word-${href.replace(/[^a-z-]/g, "")}`;
}

/** La foto de una nota, en el listado y en la nota misma. */
export function notePhotoName(slug: string): string {
  return `photo-${slug}`;
}
