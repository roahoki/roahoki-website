import type { Metadata } from "next";
import { ExperimentList } from "@/components/experiments/experiment-list";
import { NotebookHeader } from "@/components/notebook/notebook-header";
import { SectionWord } from "@/components/notebook/section-word";
import { EXPERIMENTS } from "@/lib/experiments";

export const metadata: Metadata = {
  title: "Experimentos · roahoki",
  description:
    "Los experimentos de roahoki: ideas artísticas que Joaquín prueba en la web.",
  alternates: { canonical: "/experimentos" },
};

export default function ExperimentsPage() {
  return (
    <>
      <NotebookHeader current="/experimentos" />
      <main className="ex">
        <h1>
          <SectionWord href="/experimentos">Experimentos</SectionWord>
        </h1>
        <ExperimentList experiments={EXPERIMENTS} />
      </main>
    </>
  );
}
