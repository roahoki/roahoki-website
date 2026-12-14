import type { Metadata } from "next";
import { TracePad } from "@/labs/portada/trace-pad";

export const metadata: Metadata = {
  title: "trazo · roahoki",
};

export default function TrazoPage() {
  return <TracePad />;
}
