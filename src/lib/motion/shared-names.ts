/**
 * Los nombres de lo que viaja entre páginas. Viven juntos porque cada uno se
 * usa en dos lugares: si no coinciden, no hay transición y nada avisa.
 */
export const LOGO_NAME = "logo";

/**
 * El nombre de una sección: del menú del inicio viaja al header, o crece hasta
 * ser el título de su página.
 */
export function sectionWordName(href: string): string {
  return `word-${href.replace(/[^a-z-]/g, "")}`;
}

/** La foto de una nota, en el listado y en la nota misma. */
export function notePhotoName(slug: string): string {
  return `photo-${slug}`;
}
