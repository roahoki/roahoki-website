import type { Metadata } from "next";
import { Hero } from "@/components/home/hero";
import { HomeSections } from "@/components/home/sections";

export const metadata: Metadata = {
  title: "roahoki",
  description:
    "roahoki: lo que Joaquín construye, prueba y aprende. Experimentos, logbook y quién está detrás.",
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <main className="home">
      <Hero />
      <HomeSections />
    </main>
  );
}
