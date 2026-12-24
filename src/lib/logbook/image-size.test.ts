import { describe, expect, it } from "vitest";
import { coverRatio, FALLBACK_RATIO, parseImageSize } from "./image-size";

const text = (value: string) => [...value].map((c) => c.charCodeAt(0));
const be16 = (n: number) => [n >> 8, n & 0xff];
const le16 = (n: number) => [n & 0xff, n >> 8];
const be32 = (n: number) => [...be16(n >>> 16), ...be16(n & 0xffff)];
const le32 = (n: number) => [...le16(n & 0xffff), ...le16(n >>> 16)];
const le24 = (n: number) => [n & 0xff, (n >> 8) & 0xff, n >> 16];

const file = (...parts: number[][]) => new Uint8Array(parts.flat());

const webp = (chunk: string, data: number[]) =>
  file(
    text("RIFF"),
    le32(100),
    text("WEBP"),
    text(chunk),
    le32(data.length),
    data,
    Array(8).fill(0),
  );

/** Un segmento JPEG: marcador, largo y contenido. */
const segment = (marker: number, data: number[]) => [
  0xff,
  marker,
  ...be16(data.length + 2),
  ...data,
];

const frame = (width: number, height: number, marker = 0xc0) =>
  segment(marker, [8, ...be16(height), ...be16(width), 3, 0, 0, 0]);

/** Un EXIF mínimo con solo la orientación, en cualquiera de los dos órdenes. */
function exif(orientation: number, little: boolean) {
  const u16 = little ? le16 : be16;
  const u32 = little ? le32 : be32;
  return segment(0xe1, [
    ...text("Exif"),
    0,
    0,
    ...text(little ? "II" : "MM"),
    ...u16(42),
    ...u32(8),
    ...u16(1),
    ...u16(0x0112),
    ...u16(3),
    ...u32(1),
    ...u16(orientation),
    0,
    0,
    ...u32(0),
  ]);
}

describe("parseImageSize", () => {
  it("lee PNG", () => {
    const png = file(
      [0x89],
      text("PNG\r\n\x1a\n"),
      be32(13),
      text("IHDR"),
      be32(1200),
      be32(800),
    );

    expect(parseImageSize(png)).toEqual({ width: 1200, height: 800 });
  });

  it("lee GIF", () => {
    const gif = file(text("GIF89a"), le16(320), le16(240));

    expect(parseImageSize(gif)).toEqual({ width: 320, height: 240 });
  });

  it.each([
    ["VP8 ", [0, 0, 0, 0x9d, 0x01, 0x2a, ...le16(640), ...le16(480)]],
    ["VP8L", [0x2f, ...le32(639 | (479 << 14))]],
    ["VP8X", [0, 0, 0, 0, ...le24(639), ...le24(479)]],
  ])("lee WebP %s", (chunk, data) => {
    expect(parseImageSize(webp(chunk, data))).toEqual({
      width: 640,
      height: 480,
    });
  });

  it.each([
    ["base", 0xc0],
    ["progresivo", 0xc2],
  ])("lee JPEG %s saltándose los otros segmentos", (_, marker) => {
    const jpeg = file(
      [0xff, 0xd8],
      segment(0xe0, text("JFIF")),
      segment(0xc4, [1, 2, 3]),
      frame(4000, 3000, marker),
    );

    expect(parseImageSize(jpeg)).toEqual({ width: 4000, height: 3000 });
  });

  it.each([
    [6, true, { width: 3000, height: 4000 }],
    [8, false, { width: 3000, height: 4000 }],
    [3, false, { width: 4000, height: 3000 }],
  ])("respeta la orientación EXIF %i", (orientation, little, expected) => {
    const jpeg = file(
      [0xff, 0xd8],
      exif(orientation, little),
      frame(4000, 3000),
    );

    expect(parseImageSize(jpeg)).toEqual(expected);
  });

  /** Una caja ISOBMFF: largo, nombre y contenido. */
  const box = (name: string, data: number[]) => [
    ...be32(data.length + 8),
    ...text(name),
    ...data,
  ];
  const ispe = (width: number, height: number) =>
    box("ispe", [...be32(0), ...be32(width), ...be32(height)]);
  const avif = (...boxes: number[][]) =>
    file(box("ftyp", [...text("avif"), ...be32(0)]), ...boxes);

  it("lee AVIF con el tamaño de la foto entera y no el de un mosaico", () => {
    const bytes = avif(ispe(512, 512), ispe(3000, 4000));

    expect(parseImageSize(bytes)).toEqual({ width: 3000, height: 4000 });
  });

  it("gira un AVIF con un cuarto de vuelta e ignora lo que hay en los píxeles", () => {
    const bytes = avif(
      ispe(4000, 3000),
      box("irot", [1]),
      box("mdat", ispe(9000, 9000)),
    );

    expect(parseImageSize(bytes)).toEqual({ width: 3000, height: 4000 });
  });

  it("ignora una orientación EXIF que no existe", () => {
    const jpeg = file([0xff, 0xd8], exif(9, true), frame(4000, 3000));

    expect(parseImageSize(jpeg)).toEqual({ width: 4000, height: 3000 });
  });

  it("sigue leyendo si el EXIF apunta fuera del archivo", () => {
    const broken = segment(0xe1, [
      ...text("Exif"),
      0,
      0,
      ...text("II"),
      ...le16(42),
      ...le32(0xffffff),
    ]);

    expect(
      parseImageSize(file([0xff, 0xd8], broken, frame(4000, 3000))),
    ).toEqual({ width: 4000, height: 3000 });
  });

  it.each([
    ["vacío", file()],
    ["un WebP cortado", webp("VP8 ", []).subarray(0, 20)],
    ["un AVIF sin tamaño", avif()],
    ["otra cosa", file(text("<svg></svg>                    "))],
    ["un JPEG cortado antes del tamaño", file([0xff, 0xd8], exif(1, true))],
    ["un PNG cortado", file([0x89], text("PNG"))],
  ])("devuelve null con %s", (_, bytes) => {
    expect(parseImageSize(bytes)).toBeNull();
  });
});

describe("coverRatio", () => {
  it("usa la proporción real", () => {
    expect(coverRatio({ width: 300, height: 400 })).toBe(0.75);
  });

  it("acota los extremos entre 1:2 y 2.4:1", () => {
    expect(coverRatio({ width: 100, height: 900 })).toBe(0.5);
    expect(coverRatio({ width: 900, height: 100 })).toBe(2.4);
  });

  it("sin tamaño usa 4:3", () => {
    expect(coverRatio(null)).toBe(FALLBACK_RATIO);
  });
});
