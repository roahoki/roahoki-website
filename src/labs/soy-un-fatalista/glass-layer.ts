import type { Crack, Point } from "./cracks";

// El vidrio quebrado se dibuja en dos lienzos:
//
// - La vista (visible, delante de la sala): el brillo de cada pedazo, los
//   bordes de cada grieta con luz de un lado y sombra del otro, los destellos
//   y el centro pulverizado. Funciona solo, sin WebGL.
// - El mapa de refracción (oculto): cada pedazo pintado con cuánto corre la
//   imagen (rojo y verde) y cuánto se inclina (azul). La hoja en WebGL lo lee
//   para desviar la foto pedazo por pedazo.

/** El mapa va a la mitad de resolución: los pedazos son grandes. */
const MAP_SCALE = 0.5;
/** Píxeles de corrimiento por unidad de color en el mapa. */
// Con 6, el mapa guarda corrimientos de hasta ±21 px.
export const SHIFT_PER_UNIT = 6;
export const TILT_PER_UNIT = 40;
const GROW_MS = 260;

function path(ctx: CanvasRenderingContext2D, points: Point[]) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (const [px, py] of points.slice(1)) ctx.lineTo(px, py);
}

function centroid(points: Point[]): Point {
  const sum = points.reduce(([ax, ay], [px, py]) => [ax + px, ay + py], [0, 0]);
  return [sum[0] / points.length, sum[1] / points.length];
}

/** Lo que se ve de una grieta. */
function drawCrack(ctx: CanvasRenderingContext2D, crack: Crack) {
  // Cada pedazo refleja la luz de una dirección distinta.
  for (const shard of crack.shards) {
    path(ctx, shard.points);
    ctx.closePath();
    if (shard.sheen > 0) {
      const [cx, cy] = centroid(shard.points);
      const reach = crack.size * 0.25;
      const gradient = ctx.createLinearGradient(
        cx - Math.cos(shard.angle) * reach,
        cy - Math.sin(shard.angle) * reach,
        cx + Math.cos(shard.angle) * reach,
        cy + Math.sin(shard.angle) * reach,
      );
      gradient.addColorStop(0, "rgb(255 255 255 / 0)");
      gradient.addColorStop(0.5, `rgb(255 255 255 / ${shard.sheen})`);
      gradient.addColorStop(1, "rgb(255 255 255 / 0)");
      ctx.fillStyle = gradient;
      ctx.fill();
    } else if (shard.tilt < -0.5) {
      ctx.fillStyle = `rgb(0 0 0 / ${-shard.tilt * 0.12})`;
      ctx.fill();
    }
  }

  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const edge of crack.edges) {
    const segments = edge.points.length - 1;
    for (let s = 0; s < segments; s++) {
      const [ax, ay] = edge.points[s];
      const [bx, by] = edge.points[s + 1];
      // Se afina hacia afuera.
      const width = edge.width * (1 - (s / segments) * 0.65);
      const light = edge.light[s] ?? 0.6;
      // La sombra, corrida: el borde que no da a la luz.
      ctx.strokeStyle = `rgb(0 0 0 / ${0.35 + light * 0.25})`;
      ctx.lineWidth = width + 1.2;
      ctx.beginPath();
      ctx.moveTo(ax + 0.8, ay + 0.8);
      ctx.lineTo(bx + 0.8, by + 0.8);
      ctx.stroke();
      // El brillo: el borde que agarra la luz.
      ctx.strokeStyle = `rgb(255 255 255 / ${0.35 + light * 0.6})`;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();
    }
  }

  for (const [gx, gy, r] of crack.glints) {
    const glint = ctx.createRadialGradient(gx, gy, 0, gx, gy, r);
    glint.addColorStop(0, "rgb(255 255 255 / 0.95)");
    glint.addColorStop(1, "rgb(255 255 255 / 0)");
    ctx.fillStyle = glint;
    ctx.fillRect(gx - r, gy - r, r * 2, r * 2);
  }

  // El centro: vidrio pulverizado, blanco y opaco.
  const { x, y, core } = crack;
  const dust = ctx.createRadialGradient(x, y, 0, x, y, core * 2.4);
  dust.addColorStop(0, "rgb(255 255 255 / 0.85)");
  dust.addColorStop(0.35, "rgb(240 244 244 / 0.55)");
  dust.addColorStop(1, "rgb(255 255 255 / 0)");
  ctx.fillStyle = dust;
  ctx.beginPath();
  ctx.arc(x, y, core * 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 0.7;
  ctx.strokeStyle = "rgb(255 255 255 / 0.75)";
  ctx.beginPath();
  for (const [x1, y1, x2, y2] of crack.splinters) {
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
  }
  ctx.stroke();
}

/** Lo que la hoja en WebGL lee de una grieta: cómo desvía cada pedazo. */
function drawMap(ctx: CanvasRenderingContext2D, crack: Crack) {
  for (const shard of crack.shards) {
    const r = Math.round(128 + shard.dx * SHIFT_PER_UNIT);
    const g = Math.round(128 + shard.dy * SHIFT_PER_UNIT);
    const b = Math.round(128 + shard.tilt * TILT_PER_UNIT);
    ctx.fillStyle = `rgb(${r} ${g} ${b})`;
    path(ctx, shard.points);
    ctx.closePath();
    ctx.fill();
  }
}

export class GlassLayer {
  /** El mapa de refracción, para subirlo como textura. */
  readonly map: HTMLCanvasElement;
  private baked: HTMLCanvasElement;
  private cracks: Crack[] = [];
  private frame = 0;

  constructor(
    private view: HTMLCanvasElement,
    private onMapChange: () => void,
  ) {
    this.map = document.createElement("canvas");
    this.baked = document.createElement("canvas");
    this.resize();
  }

  /** Ajusta los lienzos al tamaño de la vista y redibuja todas las grietas. */
  resize() {
    // Si una grieta se estaba abriendo, se redibuja entera con las demás.
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const width = this.view.clientWidth || 1;
    const height = this.view.clientHeight || 1;
    for (const canvas of [this.view, this.baked]) {
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
    }
    this.map.width = Math.round(width * MAP_SCALE);
    this.map.height = Math.round(height * MAP_SCALE);

    const map = this.map.getContext("2d");
    if (map) {
      map.setTransform(MAP_SCALE, 0, 0, MAP_SCALE, 0, 0);
      map.fillStyle = "rgb(128 128 128)";
      map.fillRect(0, 0, width, height);
      for (const crack of this.cracks) drawMap(map, crack);
    }
    const baked = this.baked.getContext("2d");
    if (baked) {
      baked.setTransform(ratio, 0, 0, ratio, 0, 0);
      for (const crack of this.cracks) drawCrack(baked, crack);
    }
    this.show();
    this.onMapChange();
  }

  /**
   * Agrega una grieta. Con `grow`, se abre desde el golpe hacia afuera en un
   * cuarto de segundo; sin él (movimiento reducido), aparece entera.
   */
  add(crack: Crack, grow: boolean) {
    this.finishGrowing();
    this.cracks.push(crack);

    const map = this.map.getContext("2d");
    if (map) drawMap(map, crack);
    this.onMapChange();

    const baked = this.baked.getContext("2d");
    if (!baked) return;
    if (!grow) {
      drawCrack(baked, crack);
      this.show();
      return;
    }

    const start = performance.now();
    const tick = (now: number) => {
      // La marca de rAF puede ser anterior a `start`: el progreso no baja de 0.
      const progress = Math.min(Math.max((now - start) / GROW_MS, 0), 1);
      const eased = 1 - (1 - progress) ** 3;
      this.show();
      const view = this.view.getContext("2d");
      if (view) {
        const ratio = this.view.width / (this.view.clientWidth || 1);
        view.save();
        view.setTransform(ratio, 0, 0, ratio, 0, 0);
        view.beginPath();
        view.arc(
          crack.x,
          crack.y,
          crack.core + crack.size * eased,
          0,
          Math.PI * 2,
        );
        view.clip();
        drawCrack(view, crack);
        view.restore();
      }
      if (progress < 1) {
        this.frame = requestAnimationFrame(tick);
      } else {
        this.frame = 0;
        drawCrack(baked, crack);
        this.show();
      }
    };
    this.frame = requestAnimationFrame(tick);
  }

  /** Si una grieta todavía se estaba abriendo, la deja entera. */
  private finishGrowing() {
    if (!this.frame) return;
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    const baked = this.baked.getContext("2d");
    const last = this.cracks.at(-1);
    if (baked && last) drawCrack(baked, last);
    this.show();
  }

  /** Copia a la vista las grietas ya terminadas. */
  private show() {
    const view = this.view.getContext("2d");
    if (!view) return;
    view.setTransform(1, 0, 0, 1, 0, 0);
    view.clearRect(0, 0, this.view.width, this.view.height);
    view.drawImage(this.baked, 0, 0);
  }

  clear() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.cracks = [];
    this.resize();
  }

  destroy() {
    cancelAnimationFrame(this.frame);
  }
}
