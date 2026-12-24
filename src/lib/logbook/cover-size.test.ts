import { afterEach, describe, expect, it, vi } from "vitest";
import { getCoverSize } from "./cover-size";

// Fuera de Next no hay caché: la función pasa tal cual.
vi.mock("next/cache", () => ({ unstable_cache: (fn: unknown) => fn }));

const URL_OK =
  "https://xutwlpliollsczaatoxd.supabase.co/storage/v1/object/public/logbook-images/a.gif";

const GIF = new Uint8Array([71, 73, 70, 56, 57, 97, 64, 1, 240, 0]);

const stubFetch = (impl: () => Promise<Response>) => {
  const fetch = vi.fn(impl);
  vi.stubGlobal("fetch", fetch);
  return fetch;
};

afterEach(() => vi.unstubAllGlobals());

describe("getCoverSize", () => {
  it("pide solo el comienzo del archivo y lee el tamaño", async () => {
    const fetch = stubFetch(async () => new Response(GIF, { status: 206 }));

    await expect(getCoverSize(URL_OK)).resolves.toEqual({
      width: 320,
      height: 240,
    });
    expect(fetch).toHaveBeenCalledWith(
      URL_OK,
      expect.objectContaining({ headers: { Range: "bytes=0-262143" } }),
    );
  });

  it.each([
    "https://otro.example.com/a.gif",
    "http://xutwlpliollsczaatoxd.supabase.co/a.gif",
    "no es una url",
  ])("no pide %s", async (url) => {
    const fetch = stubFetch(async () => new Response(GIF));

    await expect(getCoverSize(url)).resolves.toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });

  it.each([
    [
      "la red falla",
      async () => {
        throw new Error("timeout");
      },
    ],
    ["la respuesta es un error", async () => new Response("", { status: 404 })],
    ["no es una imagen", async () => new Response("hola")],
  ])("devuelve null si %s", async (_, impl) => {
    stubFetch(impl);

    await expect(getCoverSize(URL_OK)).resolves.toBeNull();
  });
});
