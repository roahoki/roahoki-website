import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { mockMotion } from "@/test/motion";
import { LogbookList, type LogbookListItem } from "./logbook-list";

const COVER =
  "https://xutwlpliollsczaatoxd.supabase.co/storage/v1/object/public/logbook-images/a.jpg";

function item(number: number, cover: boolean): LogbookListItem {
  const date = "2026-10-10T12:00:00.000Z";
  return {
    entry: {
      id: `id-${number}`,
      slug: `nota-${number}`,
      title: `Nota ${number}`,
      summary: `Resumen ${number}`,
      bodyMd: "",
      coverImageUrl: cover ? COVER : null,
      coverFocus: "center",
      coverCropX: 0.5,
      coverCropY: 0.5,
      coverZoom: 1,
      format: null,
      number,
      tags: ["logo", "diseño"],
      status: "published",
      publishedAt: date,
      createdAt: date,
      updatedAt: date,
    },
    coverSize: cover ? { width: 300, height: 400 } : null,
  };
}

/** De la más nueva a la más vieja, alternando con y sin foto. */
const notes = (count: number) =>
  Array.from({ length: count }, (_, i) => item(count - i, i % 2 === 0));

const titles = () =>
  screen.queryAllByRole("heading", { level: 2 }).map((h) => h.textContent);

describe("LogbookList", () => {
  afterEach(() => vi.restoreAllMocks());

  it("sin notas lo dice", () => {
    render(<LogbookList items={[]} />);

    expect(
      screen.getByText("Todavía no hay notas publicadas."),
    ).toBeInTheDocument();
  });

  it.each([1, 6, 11])("con %i notas las muestra en orden", (count) => {
    render(<LogbookList items={notes(count)} />);

    expect(titles()).toEqual(
      Array.from({ length: count }, (_, i) => `Nota ${count - i}`),
    );
    expect(screen.getAllByRole("link")).toHaveLength(count);
    expect(screen.getAllByText("última · 0.97")).toHaveLength(1);
  });

  it("los tags van solo en la última, separados por puntos", () => {
    render(<LogbookList items={notes(6)} />);

    expect(screen.getAllByText("logo · diseño")).toHaveLength(1);
  });

  it("el extracto va en la última y en las dos anchas de cada ciclo", () => {
    render(<LogbookList items={notes(11)} />);

    expect(
      screen.getAllByText(/^Resumen/).map((node) => node.textContent),
    ).toEqual([11, 10, 9, 5, 4].map((n) => `Resumen ${n}`));
  });

  it("reparte las notas en ciclos de cinco, sin repetir lugar en una fila", () => {
    const { container } = render(<LogbookList items={notes(11)} />);
    const places = [...container.querySelectorAll<HTMLElement>(".lb-item")].map(
      (li) => [
        li.className.replace("lb-item lb-slot-", ""),
        li.style.getPropertyValue("--row-d"),
        li.style.getPropertyValue("--row-m"),
      ],
    );

    expect(places.slice(0, 6)).toEqual([
      ["a", "2", "2"],
      ["b", "2", "2"],
      ["c", "3", "3"],
      ["d", "3", "4"],
      ["e", "3", "4"],
      ["a", "4", "5"],
    ]);
  });

  it("con foto respeta su proporción", () => {
    const { container } = render(<LogbookList items={[item(1, true)]} />);
    const photo = container.querySelector<HTMLElement>(".lb-photo");

    expect(photo?.style.getPropertyValue("--ratio")).toBe("0.75");
    expect(container.querySelector("img")).toHaveAttribute("alt", "");
  });

  it("sin foto muestra el número en una caja 4:3", () => {
    // Con movimiento, el número arranca en cero y cuenta.
    mockMotion(false);
    const { container } = render(<LogbookList items={[item(7, false)]} />);
    const photo = container.querySelector<HTMLElement>(".lb-photo");

    expect(Number(photo?.style.getPropertyValue("--ratio"))).toBeCloseTo(4 / 3);
    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelector("[data-motion=count]")).toHaveTextContent(
      "7",
    );
  });

  it("con foto de tamaño desconocido usa 4:3", () => {
    const { container } = render(
      <LogbookList items={[{ ...item(1, true), coverSize: null }]} />,
    );
    const photo = container.querySelector<HTMLElement>(".lb-photo");

    expect(Number(photo?.style.getPropertyValue("--ratio"))).toBeCloseTo(4 / 3);
  });
});
