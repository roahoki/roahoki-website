import { Portada } from "@/labs/portada/portada";

export default function PortadaPage() {
  return <Portada year={new Date().getFullYear()} />;
}
