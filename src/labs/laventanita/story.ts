import { ICON_PATHS } from "./brand";
import type { Flavor, Store } from "./content";
import { santiagoNow } from "./time";

// La historia de Instagram con los sabores de hoy, dibujada en el navegador
// con la misma estética de la página: el azul de la portada, el logo en
// crema, la estrella rosa y las tres voces de letra.

const W = 1080;
const H = 1920;
const PAD = 84;
const BLUE = "#032370";
const CREAM = "#efe8da";
const ACCENT = "#ff5fa2";
const INK = "#0c1a4f";

const day = new Intl.DateTimeFormat("es-CL", {
  timeZone: "America/Santiago",
  weekday: "long",
  day: "numeric",
  month: "long",
});

/** "miércoles 17 de diciembre", en Santiago. */
export function dateLabel(date: Date): string {
  return day.format(date).replace(",", "");
}

/** La familia de una fuente de next/font, leída de su variable CSS. */
function family(variable: string, fallback: string) {
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(variable)
    .trim();
  return value || fallback;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}

type Ctx = CanvasRenderingContext2D & { letterSpacing?: string };

function spacing(ctx: Ctx, px: number) {
  if ("letterSpacing" in ctx) ctx.letterSpacing = `${px}px`;
}

/** El logo es blanco con transparencia: se tiñe de crema en otro lienzo. */
function tinted(image: HTMLImageElement, color: string) {
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) return image;
  ctx.drawImage(image, 0, 0);
  ctx.globalCompositeOperation = "source-in";
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  return canvas;
}

function icon(
  ctx: Ctx,
  paths: readonly string[],
  x: number,
  y: number,
  size: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 24, size / 24);
  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const d of paths) ctx.stroke(new Path2D(d));
  ctx.restore();
}

function star(ctx: Ctx, cx: number, cy: number, r: number, turn: number) {
  const points = [
    [50, 6],
    [62, 38],
    [96, 39],
    [69, 60],
    [79, 93],
    [50, 74],
    [21, 93],
    [31, 60],
    [4, 39],
    [38, 38],
  ];
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(turn);
  ctx.scale(r / 50, r / 50);
  ctx.translate(-50, -50);
  ctx.beginPath();
  points.forEach(([x, y], i) => {
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
  ctx.fillStyle = ACCENT;
  ctx.strokeStyle = ACCENT;
  ctx.lineWidth = 7;
  ctx.lineJoin = "round";
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function tagIcons(flavor: Flavor) {
  const icons: (readonly string[])[] = [];
  if (flavor.tags?.includes("vegan")) icons.push(ICON_PATHS.vegan);
  if (flavor.tags?.includes("sin azúcar")) icons.push(ICON_PATHS.sugarFree);
  return icons;
}

/**
 * Dibuja la historia en `canvas` y la devuelve como PNG. Devuelve null si el
 * navegador no sabe dibujar (en los tests, por ejemplo).
 */
export async function drawStory(
  canvas: HTMLCanvasElement,
  { store, flavors, date }: { store: Store; flavors: Flavor[]; date: Date },
): Promise<Blob | null> {
  const ctx = canvas.getContext("2d") as Ctx | null;
  if (!ctx) return null;
  canvas.width = W;
  canvas.height = H;

  const sans = family("--lv-font-sans", "sans-serif");
  const mono = family("--lv-font-mono", "monospace");
  const serif = family("--lv-font-serif", "serif");
  await Promise.all([
    document.fonts.load(`900 80px ${sans}`),
    document.fonts.load(`800 80px ${sans}`),
    document.fonts.load(`400 30px ${mono}`),
    document.fonts.load(`italic 400 80px ${serif}`),
  ]).catch(() => undefined);
  const logo = await loadImage("/labs/laventanita/logo.png").catch(() => null);

  ctx.fillStyle = BLUE;
  ctx.fillRect(0, 0, W, H);

  // Arriba: el logo y la estrella de "hoy".
  if (logo) {
    const width = 640;
    ctx.drawImage(
      tinted(logo, CREAM),
      PAD,
      150,
      width,
      (width * logo.naturalHeight) / logo.naturalWidth,
    );
  }
  star(ctx, W - 190, 215, 118, 0.2);
  ctx.fillStyle = INK;
  ctx.font = `900 58px ${sans}`;
  spacing(ctx, -2);
  ctx.textAlign = "center";
  ctx.fillText("hoy", W - 190, 238);
  ctx.textAlign = "left";

  // El local y la fecha, en mono.
  ctx.fillStyle = CREAM;
  ctx.font = `400 32px ${mono}`;
  spacing(ctx, 3);
  ctx.fillText(`SABORES DE HOY · ${store.name.toUpperCase()}`, PAD, 430);
  ctx.globalAlpha = 0.7;
  ctx.fillText(dateLabel(date).toUpperCase(), PAD, 476);
  ctx.globalAlpha = 1;

  // La lista: el tamaño se ajusta a cuántos sabores hay.
  const top = 540;
  const room = 1130;
  const line = Math.min(104, room / Math.max(flavors.length, 1));
  const size = Math.round(line * 0.78);
  ctx.font = `800 ${size}px ${sans}`;
  spacing(ctx, -0.045 * size);
  ctx.strokeStyle = CREAM;
  flavors.forEach((flavor, i) => {
    const y = top + line * (i + 0.82);
    ctx.fillText(flavor.name, PAD, y);
    let x = PAD + ctx.measureText(flavor.name).width + size * 0.35;
    const iconSize = size * 0.6;
    for (const paths of tagIcons(flavor)) {
      icon(ctx, paths, x, y - iconSize * 0.95, iconSize);
      x += iconSize * 1.2;
    }
  });

  // Abajo: el horario de hoy, el Instagram y la leyenda.
  const opening = store.week[santiagoNow(date).day];
  ctx.fillStyle = CREAM;
  ctx.fillRect(PAD, 1716, W - PAD * 2, 2);
  ctx.font = `400 30px ${mono}`;
  spacing(ctx, 3);
  ctx.fillText(`HOY DE ${opening.open} A ${opening.close}`, PAD, 1776);
  ctx.textAlign = "right";
  ctx.fillText("@LAVENTANITACL", W - PAD, 1776);
  ctx.textAlign = "left";
  ctx.globalAlpha = 0.75;
  ctx.font = `400 26px ${mono}`;
  icon(ctx, ICON_PATHS.vegan, PAD, 1810, 32);
  ctx.fillText("VEGANO", PAD + 44, 1836);
  icon(ctx, ICON_PATHS.sugarFree, PAD + 210, 1810, 32);
  ctx.fillText("SIN AZÚCAR", PAD + 254, 1836);
  ctx.globalAlpha = 1;

  return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
}
