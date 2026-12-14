import { Portada } from "@/labs/portada/portada";
import { RokiMorph } from "@/labs/portada/roki-morph";

export default function PortadaPage() {
  // El año sale del servidor para que no dependa del reloj del visitante.
  return <Portada center={<RokiMorph year={new Date().getFullYear()} />} />;
}
