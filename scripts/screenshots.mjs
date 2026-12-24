#!/usr/bin/env node
// Capturas para las PRs, en escritorio y móvil.
//
//   pnpm screenshots capture [--base URL] [--before URL] [--motion] /ruta ...
//   pnpm screenshots publish <número de PR>
//
// capture guarda las imágenes y un manifest.json en .screenshots/. Por defecto
// "después" sale de http://localhost:3000; con --before también se captura
// "antes" (por ejemplo, https://www.roahoki.com).
//
// publish sube las imágenes a la rama `screenshots` del repo y escribe en la
// salida el markdown para pegar en la PR. Las capturas no salen de la preview
// de Vercel porque está detrás de su login.

import { execFileSync } from "node:child_process";
import {
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import {
  buildMarkdown,
  normalizeRoute,
  screenshotFileName,
  VIEWPORTS,
} from "./lib/screenshots.mjs";

const OUT_DIR = ".screenshots";
const BRANCH = "screenshots";

async function capture(args) {
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: {
      base: { type: "string", default: "http://localhost:3000" },
      before: { type: "string" },
      // Sin --motion se captura con movimiento reducido: el sitio promete que
      // así el contenido se ve quieto y entero, y la captura sale estable.
      motion: { type: "boolean", default: false },
    },
  });
  const routes = (positionals.length ? positionals : ["/"]).map(normalizeRoute);

  const { chromium } = await import("playwright");
  const browser = await chromium.launch();
  mkdirSync(OUT_DIR, { recursive: true });
  // Las capturas de una corrida anterior confundirían al publicar.
  for (const file of readdirSync(OUT_DIR)) {
    if (file.endsWith(".png")) rmSync(path.join(OUT_DIR, file));
  }

  const sources = [["despues", values.base]];
  if (values.before) sources.unshift(["antes", values.before]);

  try {
    for (const [viewport, options] of Object.entries(VIEWPORTS)) {
      const context = await browser.newContext({
        viewport: { width: options.width, height: options.height },
        deviceScaleFactor: options.deviceScaleFactor,
        isMobile: options.isMobile ?? false,
        hasTouch: options.hasTouch ?? false,
        reducedMotion: values.motion ? "no-preference" : "reduce",
      });
      const page = await context.newPage();
      for (const route of routes) {
        for (const [when, base] of sources) {
          const url = new URL(route, base).toString();
          await page.goto(url, { waitUntil: "networkidle" });
          await page.evaluate(() => document.fonts.ready);
          // El indicador del modo desarrollo de Next tapa contenido en móvil. Y
          // las franjas de cuadrícula de `notebook.css`, que en pantalla quedan
          // siempre afuera, tapan la página al capturarla entera.
          await page.addStyleTag({
            content: `nextjs-portal,
              html:has(.notebook)::before,
              html:has(.notebook)::after { display: none !important; }`,
          });
          const file = path.join(
            OUT_DIR,
            screenshotFileName(when, viewport, route),
          );
          await page.screenshot({ path: file, fullPage: true });
          console.log(file);
        }
      }
      await context.close();
    }
  } finally {
    await browser.close();
  }

  writeFileSync(
    path.join(OUT_DIR, "manifest.json"),
    `${JSON.stringify({ routes, hasBefore: Boolean(values.before) }, null, 2)}\n`,
  );
}

function gh(args, input) {
  return execFileSync("gh", args, {
    input: input === undefined ? undefined : JSON.stringify(input),
    encoding: "utf8",
    stdio: ["pipe", "pipe", "pipe"],
  });
}

function ghJson(args, input) {
  return JSON.parse(gh(args, input));
}

// La rama de capturas no comparte historia con main: crearla es armar un
// commit sin padres con un README que explica qué es.
function ensureBranch(repo) {
  try {
    gh(["api", `repos/${repo}/git/ref/heads/${BRANCH}`]);
    return;
  } catch {
    // No existe todavía.
  }
  const tree = ghJson(
    ["api", "-X", "POST", `repos/${repo}/git/trees`, "--input", "-"],
    {
      tree: [
        {
          path: "README.md",
          mode: "100644",
          type: "blob",
          content:
            "# Capturas de las PRs\n\nLas sube `pnpm screenshots publish`. Una carpeta por PR. Esta rama no se mergea.\n",
        },
      ],
    },
  );
  const commit = ghJson(
    ["api", "-X", "POST", `repos/${repo}/git/commits`, "--input", "-"],
    {
      message: "chore: rama de capturas de las PRs",
      tree: tree.sha,
      parents: [],
    },
  );
  gh(["api", "-X", "POST", `repos/${repo}/git/refs`, "--input", "-"], {
    ref: `refs/heads/${BRANCH}`,
    sha: commit.sha,
  });
}

function upload(repo, remotePath, content) {
  gh(
    [
      "api",
      "-X",
      "PUT",
      `repos/${repo}/contents/${remotePath}`,
      "--input",
      "-",
    ],
    {
      message: `chore: captura ${remotePath}`,
      content: content.toString("base64"),
      branch: BRANCH,
    },
  );
}

function publish(args) {
  const pr = args[0];
  if (!/^\d+$/.test(pr ?? "")) {
    throw new Error("Uso: pnpm screenshots publish <número de PR>");
  }
  const manifest = JSON.parse(
    readFileSync(path.join(OUT_DIR, "manifest.json"), "utf8"),
  );
  const repo = gh([
    "repo",
    "view",
    "--json",
    "nameWithOwner",
    "--jq",
    ".nameWithOwner",
  ]).trim();

  ensureBranch(repo);
  // Cada publicación va a su propia carpeta: así nunca se pisa un archivo, y
  // una PR que se vuelve a capturar no muestra la imagen vieja desde la caché
  // de GitHub.
  const stamp = Date.now().toString(36);
  for (const file of readdirSync(OUT_DIR).filter((f) => f.endsWith(".png"))) {
    upload(
      repo,
      `pr-${pr}/${stamp}/${file}`,
      readFileSync(path.join(OUT_DIR, file)),
    );
  }

  const markdown = buildMarkdown({
    routes: manifest.routes,
    hasBefore: manifest.hasBefore,
    imageUrl: (file) =>
      `https://raw.githubusercontent.com/${repo}/${BRANCH}/pr-${pr}/${stamp}/${file}`,
  });
  console.log(markdown);
}

const [command, ...rest] = process.argv.slice(2);
if (command === "capture") {
  await capture(rest);
} else if (command === "publish") {
  publish(rest);
} else {
  console.error("Uso: pnpm screenshots capture|publish ...");
  process.exit(1);
}
