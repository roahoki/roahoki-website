import type { Metadata, Viewport } from "next";
import { GridPhase } from "@/components/notebook/grid-phase";
import { palette } from "@/lib/brand/palette";
import { bricolage } from "@/lib/fonts";
import { siteUrl } from "@/lib/site";
import "../globals.css";
import "@/components/notebook/notebook.css";
import "@/components/motion/transitions.css";
import "@/components/vision/vision.css";
import "@/components/home/home.css";
import "@/components/logbook/logbook.css";
import "@/components/experiments/experiments.css";

/**
 * Layout raíz del sitio público: el inicio (`/`), `/experimentos` y el logbook
 * (`/logbook` y `/logbook/[slug]`). Bricolage sobre la cuadrícula de cuaderno.
 *
 * Comparten raíz para que navegar entre ellas no recargue la página: entre dos
 * layouts raíz distintos Next hace una carga completa, y ahí no hay transición
 * que valga.
 *
 * No hay `src/app/layout.tsx`: cada raíz del árbol trae el suyo, igual que
 * `(site)` y `admin`.
 *
 * Va solo en claro (brand book §5.3: la página es papel y el texto es tinta),
 * así que no usa `Providers`: sin tema que alternar, `next-themes` sobra.
 * `colorScheme: "light"` le avisa al navegador para que tampoco oscurezca
 * por su cuenta los controles nativos.
 */

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "light",
  themeColor: palette.paper,
};

export const metadata: Metadata = {
  // Base para resolver las URLs relativas de Open Graph.
  metadataBase: siteUrl,
  title: "roahoki",
};

export default function BrandRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // `data-scroll-behavior`: el scroll suave es para las anclas; al cambiar de
    // página Next lo apaga, o la nueva se vería subir desde donde estaba.
    <html
      lang="es"
      className={bricolage.variable}
      data-scroll-behavior="smooth"
    >
      <body className="notebook flex min-h-screen flex-col font-brand antialiased selection:bg-leaf selection:text-paper">
        {children}
        <GridPhase />
      </body>
    </html>
  );
}
