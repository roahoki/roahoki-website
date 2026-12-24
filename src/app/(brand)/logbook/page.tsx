import type { Metadata } from "next";
import { AdminFab } from "@/components/admin/admin-fab";
import { LogbookList } from "@/components/logbook/logbook-list";
import { NotebookHeader } from "@/components/notebook/notebook-header";
import { SectionWord } from "@/components/notebook/section-word";
import type { LogbookEntry } from "@/db/schema";
import { getCoverSize } from "@/lib/logbook/cover-size";
import { listPublishedEntries } from "@/lib/logbook/queries";

/**
 * El listado del logbook, en `/logbook`. Hasta el 2026-12-20 era el home; desde
 * entonces el home es roki (`src/app/(brand)/page.tsx`) y el logbook es una de sus tres
 * puertas.
 *
 * ISR y no render dinámico: el contenido cambia cuando se publica una nota, no
 * en cada visita. Una hora es el compromiso entre servir HTML cacheado a quien
 * llega desde una historia de Instagram y no tener que esperar un deploy para
 * que aparezca lo recién publicado; publicar desde el panel invalida esta
 * página al instante (`revalidateLogbook`).
 */
export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Logbook · roahoki",
  description:
    "El logbook de roahoki: lo que voy construyendo y aprendiendo, en notas cortas.",
  alternates: { canonical: "/logbook" },
};

export default async function LogbookPage() {
  let entries: LogbookEntry[] = [];
  try {
    entries = await listPublishedEntries();
  } catch {
    // Mismo criterio que `generateStaticParams` en `logbook/[slug]/page.tsx`:
    // si la base no responde durante el build se muestra el estado vacío, en
    // vez de voltear el deploy. El costo es un listado vacío cacheado hasta que
    // `revalidate` lo renueve; que no se pueda desplegar nada hasta que la base
    // vuelva, no.
  }

  // Las proporciones de las portadas no están en la base: se leen de cada foto.
  const items = await Promise.all(
    entries.map(async (entry) => ({
      entry,
      coverSize: entry.coverImageUrl
        ? await getCoverSize(entry.coverImageUrl)
        : null,
    })),
  );

  return (
    <>
      <NotebookHeader current="/logbook" />
      <main className="lb">
        <h1>
          <SectionWord href="/logbook">Logbook</SectionWord>
        </h1>
        <LogbookList items={items} />
        <AdminFab />
      </main>
    </>
  );
}
