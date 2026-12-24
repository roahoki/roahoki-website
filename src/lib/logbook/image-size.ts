/**
 * El tamaño de una imagen leído de sus primeros bytes. La base no guarda las
 * dimensiones de las portadas y el listado las necesita para respetar la
 * proporción de cada foto. Es una función pura: quién trae los bytes es
 * `cover-size.ts`.
 */
export type ImageSize = { width: number; height: number };

/** `null` si el formato no se reconoce o los bytes no alcanzan. */
export function parseImageSize(bytes: Uint8Array): ImageSize | null {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const size = readSize(bytes, view);
  return size && size.width > 0 && size.height > 0 ? size : null;
}

function ascii(bytes: Uint8Array, start: number, length: number): string {
  return String.fromCharCode(...bytes.subarray(start, start + length));
}

function readSize(bytes: Uint8Array, view: DataView): ImageSize | null {
  if (bytes.length >= 24 && ascii(bytes, 1, 3) === "PNG") {
    return { width: view.getUint32(16), height: view.getUint32(20) };
  }
  if (bytes.length >= 10 && ascii(bytes, 0, 4) === "GIF8") {
    return {
      width: view.getUint16(6, true),
      height: view.getUint16(8, true),
    };
  }
  if (ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 4) === "WEBP") {
    return readWebp(bytes, view);
  }
  if (bytes[0] === 0xff && bytes[1] === 0xd8) return readJpeg(bytes, view);
  if (ascii(bytes, 4, 8) === "ftypavif") return readAvif(bytes, view);
  return null;
}

/**
 * AVIF guarda los tamaños en cajas `ispe`. Puede haber varias (los mosaicos en
 * que se parte una foto grande, la transparencia): la foto entera es la mayor.
 * La caja `irot` dice cuántos cuartos de vuelta se gira al mostrarla.
 */
function readAvif(bytes: Uint8Array, view: DataView): ImageSize | null {
  let size: ImageSize | null = null;
  let rotated = false;

  for (let at = 12; at + 5 <= bytes.length; at++) {
    const box = ascii(bytes, at, 4);
    // Desde acá vienen los píxeles, donde esas letras no significan nada.
    if (box === "mdat") break;
    // Después del nombre van 4 bytes de versión; después, ancho y alto.
    if (box === "ispe" && at + 16 <= bytes.length) {
      const width = view.getUint32(at + 8);
      const height = view.getUint32(at + 12);
      if (!size || width * height > size.width * size.height) {
        size = { width, height };
      }
    } else if (box === "irot") {
      rotated = bytes[at + 4] % 2 === 1;
    }
  }

  return size && rotated ? { width: size.height, height: size.width } : size;
}

/** Las tres variantes de WebP guardan el tamaño en lugares distintos. */
function readWebp(bytes: Uint8Array, view: DataView): ImageSize | null {
  if (bytes.length < 30) return null;
  const chunk = ascii(bytes, 12, 4);

  if (chunk === "VP8 ") {
    return {
      width: view.getUint16(26, true) & 0x3fff,
      height: view.getUint16(28, true) & 0x3fff,
    };
  }
  if (chunk === "VP8L") {
    const bits = view.getUint32(21, true);
    return {
      width: (bits & 0x3fff) + 1,
      height: ((bits >>> 14) & 0x3fff) + 1,
    };
  }
  if (chunk === "VP8X") {
    const uint24 = (at: number) =>
      view.getUint16(at, true) + (bytes[at + 2] << 16);
    return { width: uint24(24) + 1, height: uint24(27) + 1 };
  }
  return null;
}

/**
 * En JPEG el tamaño está en el segmento SOF, después de los metadatos. Una foto
 * de celular suele venir acostada con la orientación anotada en EXIF: el
 * navegador la gira, así que acá también.
 */
function readJpeg(bytes: Uint8Array, view: DataView): ImageSize | null {
  let rotated = false;
  let at = 2;

  while (at + 9 < bytes.length) {
    if (bytes[at] !== 0xff) return null;
    const marker = bytes[at + 1];
    // Bytes de relleno entre segmentos.
    if (marker === 0xff) {
      at += 1;
      continue;
    }

    // C4, C8 y CC caen en el rango de los SOF pero son otra cosa.
    const isFrame =
      marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker);
    if (isFrame) {
      const height = view.getUint16(at + 5);
      const width = view.getUint16(at + 7);
      return rotated ? { width: height, height: width } : { width, height };
    }

    const length = view.getUint16(at + 2);
    if (marker === 0xe1 && ascii(bytes, at + 4, 4) === "Exif") {
      // Del 5 al 8, la foto está girada un cuarto de vuelta.
      const orientation = exifOrientation(bytes, view, at + 10);
      rotated = orientation >= 5 && orientation <= 8;
    }
    at += 2 + length;
  }

  return null;
}

/** La orientación (1 a 8) del bloque TIFF que empieza en `tiff`; 1 si no está. */
function exifOrientation(
  bytes: Uint8Array,
  view: DataView,
  tiff: number,
): number {
  if (tiff + 8 > bytes.length) return 1;
  const little = ascii(bytes, tiff, 2) === "II";
  const directory = tiff + view.getUint32(tiff + 4, little);
  if (directory + 2 > bytes.length) return 1;

  const count = view.getUint16(directory, little);
  for (let i = 0; i < count; i++) {
    const entry = directory + 2 + i * 12;
    if (entry + 12 > bytes.length) break;
    if (view.getUint16(entry, little) === 0x0112) {
      return view.getUint16(entry + 8, little);
    }
  }
  return 1;
}

/** La proporción (ancho / alto) de la caja de una foto sin tamaño conocido. */
export const FALLBACK_RATIO = 4 / 3;

/** Más alta o más apaisada que esto, una foto desarma la composición. */
const MIN_RATIO = 1 / 2;
const MAX_RATIO = 2.4;

export function coverRatio(size: ImageSize | null): number {
  if (!size) return FALLBACK_RATIO;
  return Math.min(Math.max(size.width / size.height, MIN_RATIO), MAX_RATIO);
}
