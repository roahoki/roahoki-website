import { SiteFooter } from "@/components/site-footer";

/**
 * Las páginas interiores llevan el footer, pegado abajo aunque la página sea
 * corta. El inicio no: termina en la máquina leyendo la letra. El header lo
 * pone cada página, porque cambia según la sección en la que se está.
 */
export default function InnerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <div className="flex-1">{children}</div>
      <SiteFooter />
    </>
  );
}
