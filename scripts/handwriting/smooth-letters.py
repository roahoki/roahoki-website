"""Suaviza las letras de roahoki exportadas de Figma y genera handwriting.ts.

Uso, desde la raíz del repo:
  python3 scripts/handwriting/smooth-letters.py scripts/handwriting/figma src/components/home/handwriting.ts

Los SVG de `figma/` se exportaron de los nodos 168:138 a 168:142 (letras) y
169:629 (la R) del archivo roahoki-website.
"""

import math
import re
import sys
from pathlib import Path

SRC = Path(sys.argv[1])
OUT = Path(sys.argv[2])

# Posición absoluta de cada nodo en Figma (x, y) y matriz si está rotado.
NODES = [
    ("r", "r.svg", (1, 0, 2322, 0, 1, 1559)),
    ("o", "o1.svg", (1, 0, 2374, 0, 1, 1558)),
    ("a", "a.svg", (1, 0, 2429, 0, 1, 1555)),
    ("h", "h.svg", (1, 0, 2496, 0, 1, 1534)),
    ("o2", "o2.svg", (1, 0, 2575, 0, 1, 1559)),
    ("k", "k.svg", (1, 0, 2617, 0, 1, 1542)),
    ("i", "i.svg", (1, 0, 2702, 0, 1, 1573)),
    (
        "idot",
        "idot.svg",
        (
            0.8030981421470642,
            0.5958467721939087,
            2696.8701171875,
            -0.5958467721939087,
            0.8030981421470642,
            1555.146728515625,
        ),
    ),
]
R_NODE = ("R", "R.svg", (1, 0, 2427, 0, 1, 1709))

PAD = 4
ORIGIN = (2322 - PAD, 1534 - PAD)

SAMPLE = 0.6  # separación al muestrear el contorno
SIGMA = 6.5  # cuánto se alisa el borde (en unidades de Figma); Joaquín eligió 6.5 (2,8 dejaba bultos, 9 se come el punto de la i)
OUTPUT_STEP = 3.2  # separación de los puntos del path final
MIN_AREA = 25  # lo más chico que esto es ruido del calco

TOKEN = re.compile(r"[MmLlHhVvCcSsQqZz]|-?\d*\.?\d+(?:e-?\d+)?")


def main_path(svg: str) -> str:
    # La forma está en <defs> (con id stroke0) o directo como <path ... fill>.
    m = re.search(r'<path id="stroke0[^"]*" d="([^"]+)"', svg)
    if m:
        return m.group(1)
    m = re.search(r'<path[^>]* d="([^"]+)"[^>]*fill="#', svg)
    if m:
        return m.group(1)
    raise ValueError("sin path")


def cubic(p0, p1, p2, p3, steps=14):
    out = []
    for i in range(1, steps + 1):
        t = i / steps
        mt = 1 - t
        out.append(
            (
                mt**3 * p0[0] + 3 * mt * mt * t * p1[0] + 3 * mt * t * t * p2[0] + t**3 * p3[0],
                mt**3 * p0[1] + 3 * mt * mt * t * p1[1] + 3 * mt * t * t * p2[1] + t**3 * p3[1],
            )
        )
    return out


def parse(d: str):
    """Subpaths como listas de puntos (polilíneas cerradas)."""
    tokens = TOKEN.findall(d)
    i = 0
    subpaths = []
    current = []
    pos = (0.0, 0.0)
    start = (0.0, 0.0)
    cmd = None
    last_ctrl = None

    def num():
        nonlocal i
        v = float(tokens[i])
        i += 1
        return v

    while i < len(tokens):
        if re.match(r"[A-Za-z]", tokens[i]):
            cmd = tokens[i]
            i += 1
        rel = cmd.islower()
        c = cmd.upper()
        ox, oy = pos if rel else (0.0, 0.0)
        if c == "M":
            if current:
                subpaths.append(current)
            pos = (ox + num(), oy + num())
            start = pos
            current = [pos]
            cmd = "l" if rel else "L"
            last_ctrl = None
        elif c == "L":
            pos = (ox + num(), oy + num())
            current.append(pos)
            last_ctrl = None
        elif c == "H":
            pos = ((pos[0] if rel else 0) + num(), pos[1])
            current.append(pos)
            last_ctrl = None
        elif c == "V":
            pos = (pos[0], (pos[1] if rel else 0) + num())
            current.append(pos)
            last_ctrl = None
        elif c == "C":
            p1 = (ox + num(), oy + num())
            p2 = (ox + num(), oy + num())
            p3 = (ox + num(), oy + num())
            current += cubic(pos, p1, p2, p3)
            last_ctrl = p2
            pos = p3
        elif c == "S":
            p1 = (2 * pos[0] - last_ctrl[0], 2 * pos[1] - last_ctrl[1]) if last_ctrl else pos
            p2 = (ox + num(), oy + num())
            p3 = (ox + num(), oy + num())
            current += cubic(pos, p1, p2, p3)
            last_ctrl = p2
            pos = p3
        elif c == "Q":
            q = (ox + num(), oy + num())
            p3 = (ox + num(), oy + num())
            p1 = (pos[0] + 2 / 3 * (q[0] - pos[0]), pos[1] + 2 / 3 * (q[1] - pos[1]))
            p2 = (p3[0] + 2 / 3 * (q[0] - p3[0]), p3[1] + 2 / 3 * (q[1] - p3[1]))
            current += cubic(pos, p1, p2, p3)
            last_ctrl = None
            pos = p3
        elif c == "Z":
            if current:
                subpaths.append(current)
            current = []
            pos = start
            last_ctrl = None
        else:
            raise ValueError(f"comando {cmd}")
    if current:
        subpaths.append(current)
    return subpaths


def area(pts):
    return 0.5 * sum(
        pts[k][0] * pts[(k + 1) % len(pts)][1] - pts[(k + 1) % len(pts)][0] * pts[k][1]
        for k in range(len(pts))
    )


def resample(pts, step):
    closed = pts + [pts[0]]
    lengths = [0.0]
    for a, b in zip(closed, closed[1:]):
        lengths.append(lengths[-1] + math.dist(a, b))
    total = lengths[-1]
    n = max(8, int(total / step))
    out = []
    j = 0
    for k in range(n):
        target = total * k / n
        while lengths[j + 1] < target:
            j += 1
        seg = lengths[j + 1] - lengths[j] or 1
        t = (target - lengths[j]) / seg
        a, b = closed[j], closed[j + 1]
        out.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t))
    return out


def smooth(pts, sigma_pts):
    n = len(pts)
    radius = int(sigma_pts * 3)
    weights = [math.exp(-(k * k) / (2 * sigma_pts * sigma_pts)) for k in range(-radius, radius + 1)]
    total = sum(weights)
    out = []
    for idx in range(n):
        x = y = 0.0
        for w, k in zip(weights, range(-radius, radius + 1)):
            p = pts[(idx + k) % n]
            x += w * p[0]
            y += w * p[1]
        out.append((x / total, y / total))
    return out


def to_path(pts):
    """Polilínea cerrada → curvas Catmull-Rom como Bézier cúbicas."""
    n = len(pts)
    f = lambda v: f"{v:.1f}".rstrip("0").rstrip(".")
    d = f"M{f(pts[0][0])} {f(pts[0][1])}"
    for k in range(n):
        p0, p1, p2, p3 = pts[k - 1], pts[k], pts[(k + 1) % n], pts[(k + 2) % n]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f"C{f(c1[0])} {f(c1[1])} {f(c2[0])} {f(c2[1])} {f(p2[0])} {f(p2[1])}"
    return d + "Z"


def outlines(file, matrix, place=lambda p: p):
    """Los contornos alisados de una forma, ya en el espacio de la palabra."""
    a, b, tx, c, dd, ty = matrix
    subs = parse(main_path((SRC / file).read_text()))
    out = []
    for sub in subs:
        if len(sub) < 3 or abs(area(sub)) < MIN_AREA:
            continue
        pts = resample(sub, SAMPLE)
        pts = smooth(pts, SIGMA / SAMPLE)
        pts = resample(pts, OUTPUT_STEP)
        # Local de Figma → absoluto → espacio de la palabra.
        out.append([place((a * x + b * y + tx - ORIGIN[0], c * x + dd * y + ty - ORIGIN[1])) for x, y in pts])
    return out


def letter(file, matrix, place=lambda p: p):
    return "".join(to_path(pts) for pts in outlines(file, matrix, place))


# --- Cierre morfológico -------------------------------------------------------
#
# Tapa las muescas y los cortes angostos que dejó el plumón con poca tinta sin
# cambiar la forma general: se pinta la letra en una imagen, se desenfoca y se
# corta en la mitad del gris (lo que queda adentro engorda y adelgaza lo mismo),
# y se vuelve a trazar el contorno. Es lo que hace un filtro SVG de desenfoque
# con umbral; acá queda horneado en la forma.

CLOSE_SIGMA = 2.0  # en unidades de la palabra; Joaquín eligió 2 (más, redondea)
RASTER = 6  # píxeles por unidad


def rasterize(polys, x0, y0, w, h):
    """Relleno par-impar de los polígonos, muestreado en el centro de cada píxel."""
    img = [[0.0] * w for _ in range(h)]
    edges = []
    for pts in polys:
        for (ax, ay), (bx, by) in zip(pts, pts[1:] + pts[:1]):
            edges.append(((ax - x0) * RASTER, (ay - y0) * RASTER, (bx - x0) * RASTER, (by - y0) * RASTER))
    for row in range(h):
        yc = row + 0.5
        xs = []
        for ax, ay, bx, by in edges:
            if (ay <= yc < by) or (by <= yc < ay):
                xs.append(ax + (yc - ay) * (bx - ax) / (by - ay))
        xs.sort()
        line = img[row]
        for k in range(0, len(xs) - 1, 2):
            start = max(0, int(math.ceil(xs[k] - 0.5)))
            end = min(w, int(math.floor(xs[k + 1] - 0.5)) + 1)
            for col in range(start, end):
                line[col] = 1.0
    return img


def box_blur_rows(img, r):
    out = []
    for line in img:
        n = len(line)
        acc = sum(line[0 : r + 1])
        res = [0.0] * n
        size = 2 * r + 1
        for i in range(n):
            res[i] = acc / size
            add = i + r + 1
            sub = i - r
            if add < n:
                acc += line[add]
            if sub >= 0:
                acc -= line[sub]
        out.append(res)
    return out


def transpose(img):
    return [list(col) for col in zip(*img)]


def gaussian(img, sigma_px):
    # Tres pasadas de desenfoque de caja ≈ gaussiano.
    r = max(1, int(round((math.sqrt(12 * sigma_px * sigma_px / 3 + 1) - 1) / 2)))
    for _ in range(3):
        img = box_blur_rows(img, r)
    img = transpose(img)
    for _ in range(3):
        img = box_blur_rows(img, r)
    return transpose(img)


def contours(img, level=0.5):
    """Marching squares: los contornos donde la imagen cruza `level`."""
    h, w = len(img), len(img[0])

    def point(edge):
        kind, x, y = edge
        if kind == "h":
            a, b = img[y][x], img[y][x + 1]
            t = (level - a) / (b - a)
            return (x + t, y)
        a, b = img[y][x], img[y + 1][x]
        t = (level - a) / (b - a)
        return (x, y + t)

    links = {}

    def link(e1, e2):
        links.setdefault(e1, []).append(e2)
        links.setdefault(e2, []).append(e1)

    for y in range(h - 1):
        for x in range(w - 1):
            tl, tr = img[y][x] >= level, img[y][x + 1] >= level
            br, bl = img[y + 1][x + 1] >= level, img[y + 1][x] >= level
            case = tl * 8 + tr * 4 + br * 2 + bl
            if case in (0, 15):
                continue
            T, B, L, R = ("h", x, y), ("h", x, y + 1), ("v", x, y), ("v", x + 1, y)
            center = (img[y][x] + img[y][x + 1] + img[y + 1][x + 1] + img[y + 1][x]) / 4 >= level
            pairs = {
                1: [(L, B)], 2: [(B, R)], 3: [(L, R)], 4: [(T, R)],
                5: [(L, T), (B, R)] if center else [(T, R), (L, B)],
                6: [(T, B)], 7: [(L, T)], 8: [(L, T)], 9: [(T, B)],
                10: [(T, R), (L, B)] if center else [(L, T), (B, R)],
                11: [(T, R)], 12: [(L, R)], 13: [(B, R)], 14: [(L, B)],
            }[case]
            for e1, e2 in pairs:
                link(e1, e2)

    loops = []
    seen = set()
    for start in links:
        if start in seen:
            continue
        loop = [start]
        seen.add(start)
        prev, cur = None, start
        while True:
            nxt = [e for e in links[cur] if e != prev]
            if not nxt or nxt[0] == start:
                break
            prev, cur = cur, nxt[0]
            if cur in seen:
                break
            seen.add(cur)
            loop.append(cur)
        if len(loop) > 8:
            loops.append([point(e) for e in loop])
    return loops


def inside(pt, poly):
    x, y = pt
    hit = False
    for (ax, ay), (bx, by) in zip(poly, poly[1:] + poly[:1]):
        if (ay > y) != (by > y) and x < ax + (y - ay) * (bx - ax) / (by - ay):
            hit = not hit
    return hit


def close_shape(polys):
    xs = [x for p in polys for x, _ in p]
    ys = [y for p in polys for _, y in p]
    margin = CLOSE_SIGMA * 4
    x0, y0 = min(xs) - margin, min(ys) - margin
    w = int((max(xs) + margin - x0) * RASTER)
    h = int((max(ys) + margin - y0) * RASTER)
    img = gaussian(rasterize(polys, x0, y0, w, h), CLOSE_SIGMA * RASTER)
    loops = [[(x0 + (x + 0.5) / RASTER, y0 + (y + 0.5) / RASTER) for x, y in loop] for loop in contours(img)]
    loops = [loop for loop in loops if abs(area(loop)) >= MIN_AREA]
    out = []
    for loop in loops:
        # Un contorno dentro de otro es un hueco: va en el sentido contrario
        # para que el relleno lo respete.
        depth = sum(inside(loop[0], other) for other in loops if other is not loop)
        clockwise = area(loop) > 0
        if (depth % 2 == 1) == clockwise:
            loop = loop[::-1]
        pts = resample(loop, 0.6)
        pts = smooth(pts, 0.8 / 0.6)
        out.append(resample(pts, OUTPUT_STEP))
    return out


letters = [(name, "".join(to_path(p) for p in close_shape(outlines(file, m)))) for name, file, m in NODES]

# La R se acomoda sobre la r: mismo borde izquierdo y misma línea de base, un
# poco más alta que la r.
r_left, r_bottom = 2322 - ORIGIN[0], 1559 + 77.34 - ORIGIN[1]
r_height = 77.34
R_SCALE = r_height * 1.3 / 175.71
R_ORIGIN = (2427 - ORIGIN[0], 1709 - ORIGIN[1])


def place_R(p):
    return (
        r_left + (p[0] - R_ORIGIN[0]) * R_SCALE,
        r_bottom - 175.71 * R_SCALE + (p[1] - R_ORIGIN[1]) * R_SCALE,
    )


R_path = letter(R_NODE[1], R_NODE[2], place_R)

width = 2720.3 + PAD - ORIGIN[0]
height = 1638.5 + PAD - ORIGIN[1]

# roki nace donde se amontonan las letras: un poco más arriba del centro de la
# palabra (Joaquín lo pidió así). El centro de su cabeza (190, 180 en el
# dibujo) cae ahí.
LIFT = 22
PILE_CENTER = (width / 2, height / 2 - LIFT)
HEAD_HEIGHT = 360
HEAD_CENTER = (190.5, 180)
ROKI_SCALE = round(r_height * 1.45 / HEAD_HEIGHT, 4)
ROKI_OX = round(PILE_CENTER[0] - HEAD_CENTER[0] * ROKI_SCALE, 2)
ROKI_OY = round(PILE_CENTER[1] - HEAD_CENTER[1] * ROKI_SCALE, 2)


# El montón: una masa blanda en la que se funden las letras antes de volverse
# roki. Tres versiones con el temblor corrido, para que la masa respire
# pasando de una a otra (todas con los mismos puntos: el morph es suave).
def pile_path(phase):
    cx, cy = PILE_CENTER
    pts = []
    for k in range(48):
        t = k / 48 * 2 * math.pi
        r = 40 * (1 + 0.1 * math.sin(3 * t + 0.4 + phase) + 0.06 * math.sin(5 * t + 1.9 - phase * 1.3))
        pts.append((cx + math.cos(t) * r * 1.15, cy + math.sin(t) * r))
    return to_path(pts)


PILES = [pile_path(phase) for phase in (0, 1.4, 2.9)]

body = [
    "// Generado desde Figma (archivo roahoki-website): el roahoki escrito a mano",
    "// por Joaquín, letra por letra, y su R. Los contornos del calco se alisaron,",
    "// se les sacó el ruido y se cerraron las muescas de las letras",
    "// (scripts/handwriting/smooth-letters.py). No editar a mano.",
    "",
    f"export const WORD_VIEWBOX = {{ x: 0, y: 0, width: {width:.1f}, height: {height:.1f} }} as const;",
    "",
    "/** Las letras de izquierda a derecha; la i trae su punto aparte. */",
    "export const LETTERS = [",
]
for name, d in letters:
    body.append(f'  {{ id: "{name}", d: "{d}" }},')
body += [
    "] as const;",
    "",
    "/**",
    " * La masa en que se funden las letras amontonadas, un poco más arriba del",
    " * centro de la palabra. Tres formas del mismo contorno, para que respire.",
    " */",
    "export const PILE_PATHS = [",
    *[f'  "{d}",' for d in PILES],
    "] as const;",
    "",
    "/** La R, sobre la r. No la usa la entrada actual; queda por si vuelve. */",
    f'export const R_PATH = "{R_path}";',
    "",
    "/**",
    " * Dónde nace roki dentro de la palabra: un punto del dibujo (x, y) cae en",
    " * (ox + x * s, oy + y * s). La cabeza queda donde estaba el montón.",
    " */",
    f"export const ROKI_IN_WORD = {{ ox: {ROKI_OX}, oy: {ROKI_OY}, s: {ROKI_SCALE} }} as const;",
    "",
]
OUT.write_text("\n".join(body))
sizes = {name: len(d) for name, d in letters}
print("ok", sizes, "R", len(R_path), "roki", ROKI_OX, ROKI_OY, ROKI_SCALE)
