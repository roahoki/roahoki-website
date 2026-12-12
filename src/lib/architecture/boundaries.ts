import path from "node:path";

// Los límites entre el núcleo y los laboratorios (CLAUDE.md, "Las dos capas").
// Biome no puede expresar "un laboratorio no importa de otro" sin listar cada
// slug, así que se verifican acá, sobre los imports ya resueltos a rutas.

export type SourceFile = {
  /** Ruta relativa a la raíz del repo, con `/`. */
  path: string;
  source: string;
};

export type Violation = {
  file: string;
  specifier: string;
  reason: string;
};

const LAB_ROOTS = ["src/labs/", "src/app/(labs)/"];

// Lo que un laboratorio no toca: la base, la autenticación y la API. Si
// necesita datos, la query se agrega al núcleo en una PR aparte.
const FORBIDDEN_FOR_LABS: { prefix: string; reason: string }[] = [
  { prefix: "src/db", reason: "un laboratorio no accede a la base" },
  { prefix: "src/lib/auth", reason: "un laboratorio no toca la autenticación" },
  { prefix: "src/app/api", reason: "un laboratorio no usa la API del núcleo" },
  { prefix: "drizzle-orm", reason: "un laboratorio no accede a la base" },
  { prefix: "@supabase/", reason: "un laboratorio no accede a Supabase" },
];

// `import x from "y"`, `export { x } from "y"`, `import "y"` e `import("y")`.
const IMPORT_RE = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)["']([^"']+)["']/g;

export function importSpecifiers(source: string): string[] {
  return [...source.matchAll(IMPORT_RE)].map((match) => match[1]);
}

/** El slug del laboratorio al que pertenece una ruta, o null si es núcleo. */
export function labOf(filePath: string): string | null {
  for (const root of LAB_ROOTS) {
    if (filePath.startsWith(root)) {
      return filePath.slice(root.length).split("/")[0] || null;
    }
  }
  return null;
}

/**
 * Resuelve un import a una ruta relativa al repo. Los paquetes externos se
 * devuelven tal cual (`drizzle-orm/pg-core`).
 */
export function resolveSpecifier(fromFile: string, specifier: string): string {
  if (specifier.startsWith("@/")) {
    return `src/${specifier.slice(2)}`;
  }
  if (specifier.startsWith(".")) {
    return path.posix.normalize(
      path.posix.join(path.posix.dirname(fromFile), specifier),
    );
  }
  return specifier;
}

export function findBoundaryViolations(files: SourceFile[]): Violation[] {
  const violations: Violation[] = [];

  for (const file of files) {
    const ownLab = labOf(file.path);

    for (const specifier of importSpecifiers(file.source)) {
      const target = resolveSpecifier(file.path, specifier);
      const targetLab = labOf(`${target}/`);

      if (ownLab === null && targetLab !== null) {
        violations.push({
          file: file.path,
          specifier,
          reason: `el núcleo no importa de un laboratorio (${targetLab})`,
        });
        continue;
      }

      if (ownLab !== null && targetLab !== null && targetLab !== ownLab) {
        violations.push({
          file: file.path,
          specifier,
          reason: `un laboratorio no importa de otro (${ownLab} → ${targetLab}); lo compartido se sube al núcleo`,
        });
        continue;
      }

      if (ownLab !== null) {
        const forbidden = FORBIDDEN_FOR_LABS.find(({ prefix }) =>
          prefix.endsWith("/")
            ? target.startsWith(prefix)
            : target === prefix || target.startsWith(`${prefix}/`),
        );
        if (forbidden) {
          violations.push({
            file: file.path,
            specifier,
            reason: forbidden.reason,
          });
        }
      }
    }
  }

  return violations;
}
