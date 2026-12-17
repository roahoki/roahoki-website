import type { Metadata } from "next";
import { Panel } from "@/labs/laventanita/panel";

export const metadata: Metadata = {
  title: "Panel · La Ventanita",
};

export default function LaVentanitaPanelPage() {
  return <Panel />;
}
