import "server-only";
import { unstable_cache } from "next/cache";
import nextConfig from "../../../next.config";
import { type ImageSize, parseImageSize } from "./image-size";

/** Alcanza para pasar el EXIF y la miniatura de una foto de celular. */
const HEAD_BYTES = 256 * 1024;
const TIMEOUT_MS = 3000;

/** Solo los hosts que `next/image` ya acepta: la URL viene de la base. */
function isAllowed(url: string): boolean {
  const parsed = URL.parse(url);
  return (nextConfig.images?.remotePatterns ?? []).some(
    (pattern) =>
      parsed?.protocol === `${pattern.protocol}:` &&
      parsed.hostname === pattern.hostname,
  );
}

/** Los primeros bytes, aunque el servidor ignore `Range` y mande todo. */
async function readHead(url: string): Promise<Uint8Array> {
  const response = await fetch(url, {
    headers: { Range: `bytes=0-${HEAD_BYTES - 1}` },
    // Un redirect podría salir de la lista de hosts permitidos.
    redirect: "error",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok || !response.body) {
    throw new Error(`No se pudo leer ${url}: ${response.status}`);
  }

  const reader = response.body.getReader();
  const chunks: Uint8Array<ArrayBuffer>[] = [];
  let length = 0;
  while (length < HEAD_BYTES) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(new Uint8Array(value));
    length += value.length;
  }
  await reader.cancel();

  return new Uint8Array(await new Blob(chunks).arrayBuffer());
}

// Con `unstable_cache` y no con el caché de `fetch`, que no guarda las
// respuestas parciales (206). Cada subida tiene una URL nueva, así que el
// tamaño de una URL no cambia. Guardar una nota revalida `/logbook` y vence
// también estas entradas: ahí se vuelven a leer, y con pocas notas no pesa. Un
// fallo lanza y por eso no queda guardado.
const readCachedSize = unstable_cache(
  async (url: string): Promise<ImageSize> => {
    const size = parseImageSize(await readHead(url));
    if (!size) throw new Error(`Formato de imagen no reconocido: ${url}`);
    return size;
  },
  ["cover-size"],
  { revalidate: 60 * 60 * 24 * 30 },
);

/** El tamaño de una portada, o `null` si no se puede saber. */
export async function getCoverSize(url: string): Promise<ImageSize | null> {
  if (!isAllowed(url)) return null;
  try {
    return await readCachedSize(url);
  } catch (error) {
    // La foto se ve igual, en 4:3: sin este aviso nadie sabría por qué.
    console.warn(`Portada sin tamaño: ${url}`, error);
    return null;
  }
}
