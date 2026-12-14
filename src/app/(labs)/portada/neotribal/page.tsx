import type { Metadata } from "next";
import { NeoTribalRoki } from "@/labs/portada/neotribal-roki";
import { Portada } from "@/labs/portada/portada";
import { tribalRoki } from "@/labs/portada/tribal";

export const metadata: Metadata = {
  title: "roahoki · neo tribal",
};

/** La portada con roki neo tribal, para probar un cambio de estética. */
export default function NeoTribalPage() {
  return <Portada center={<NeoTribalRoki roki={tribalRoki()} />} />;
}
