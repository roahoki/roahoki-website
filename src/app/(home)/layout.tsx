import type { Metadata, Viewport } from "next";
import { bricolage } from "@/lib/fonts";
import { siteUrl } from "@/lib/site";
import "@/components/notebook/notebook.css";
import "@/components/home/home.css";

/**
 * Layout raíz del inicio (`/`). Trae su propio tema, como cada raíz del árbol:
 * los tres colores y la cuadrícula de cuaderno viven en `notebook.css` (lo
 * propio del hero, en `home.css`), no en `globals.css`, porque el resto del
 * sitio todavía usa la marca anterior.
 */
export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: "roahoki",
  description:
    "roahoki: lo que Joaquín construye, prueba y aprende. Experimentos, logbook y quién está detrás.",
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "light",
  themeColor: "#eeece3",
};

export default function HomeRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className={bricolage.variable}>
      <body>{children}</body>
    </html>
  );
}
