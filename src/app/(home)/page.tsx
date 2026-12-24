import { Hero } from "@/components/home/hero";
import { HomeSections } from "@/components/home/sections";

export default function HomePage() {
  return (
    <main className="home notebook">
      <Hero />
      <HomeSections />
    </main>
  );
}
