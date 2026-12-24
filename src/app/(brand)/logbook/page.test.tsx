import { render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { mockMotion } from "@/test/motion";
import LogbookPage from "./page";

const note = (number: number, coverImageUrl: string | null) => ({
  id: String(number),
  number,
  slug: `nota-${number}`,
  title: `Nota ${number}`,
  summary: null,
  coverImageUrl,
  coverCropX: 0.5,
  coverCropY: 0.5,
  coverZoom: 1,
  tags: [],
  publishedAt: "2026-10-10T12:00:00.000Z",
});

vi.mock("@/lib/logbook/queries", () => ({
  listPublishedEntries: async () => [
    note(3, "https://xutwlpliollsczaatoxd.supabase.co/alta.jpg"),
    note(2, "https://xutwlpliollsczaatoxd.supabase.co/rota.jpg"),
    note(1, null),
  ],
}));

// El botón de edición pide el router de Next, que acá no existe.
vi.mock("@/components/admin/admin-fab", () => ({ AdminFab: () => null }));

vi.mock("@/lib/logbook/cover-size", () => ({
  getCoverSize: async (url: string) =>
    url.endsWith("alta.jpg") ? { width: 300, height: 400 } : null,
}));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it("lista las notas aunque no se pueda leer el tamaño de una portada", async () => {
  mockMotion(false);
  const { container } = render(await LogbookPage());

  expect(
    screen.getByRole("heading", { level: 1, name: "Logbook" }),
  ).toBeInTheDocument();
  const ratios = Array.from(
    container.querySelectorAll<HTMLElement>(".lb-photo"),
  ).map((photo) => Number(photo.style.getPropertyValue("--ratio")));
  expect(ratios).toEqual([0.75, 4 / 3, 4 / 3]);
});
