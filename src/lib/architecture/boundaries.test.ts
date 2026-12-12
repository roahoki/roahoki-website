import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  findBoundaryViolations,
  importSpecifiers,
  labOf,
  resolveSpecifier,
  type SourceFile,
} from "./boundaries";

describe("importSpecifiers", () => {
  it("encuentra imports estáticos, de tipos, re-exports, de efecto y dinámicos", () => {
    const source = [
      'import a from "a";',
      'import type { B } from "b";',
      'export { c } from "./c";',
      'import "d.css";',
      'const e = await import("e");',
    ].join("\n");
    expect(importSpecifiers(source)).toEqual(["a", "b", "./c", "d.css", "e"]);
  });
});

describe("labOf", () => {
  it("reconoce las dos raíces de un laboratorio", () => {
    expect(labOf("src/labs/cine/poster.tsx")).toBe("cine");
    expect(labOf("src/app/(labs)/cine/page.tsx")).toBe("cine");
  });

  it("devuelve null para el núcleo", () => {
    expect(labOf("src/components/entry-card.tsx")).toBeNull();
    expect(labOf("src/app/(brand)/page.tsx")).toBeNull();
  });
});

describe("resolveSpecifier", () => {
  it("resuelve el alias y las rutas relativas", () => {
    expect(resolveSpecifier("src/app/x/page.tsx", "@/labs/cine")).toBe(
      "src/labs/cine",
    );
    expect(
      resolveSpecifier("src/app/(labs)/cine/page.tsx", "../../../labs/cine/a"),
    ).toBe("src/labs/cine/a");
  });

  it("deja los paquetes externos como están", () => {
    expect(resolveSpecifier("src/a.ts", "drizzle-orm/pg-core")).toBe(
      "drizzle-orm/pg-core",
    );
  });
});

describe("findBoundaryViolations", () => {
  const file = (filePath: string, source: string): SourceFile => ({
    path: filePath,
    source,
  });

  it("deja que un laboratorio use su propio código y el núcleo compartido", () => {
    const files = [
      file(
        "src/app/(labs)/cine/page.tsx",
        'import { Poster } from "@/labs/cine/poster";\nimport { cn } from "@/lib/utils";',
      ),
      file(
        "src/labs/cine/poster.tsx",
        'import { Logo } from "@/components/brand/logo";',
      ),
    ];
    expect(findBoundaryViolations(files)).toEqual([]);
  });

  it("no deja que el núcleo importe de un laboratorio", () => {
    const [violation] = findBoundaryViolations([
      file(
        "src/app/(brand)/page.tsx",
        'import { Poster } from "@/labs/cine/poster";',
      ),
    ]);
    expect(violation.reason).toMatch(/el núcleo no importa de un laboratorio/);
  });

  it("no deja que un laboratorio importe de otro, ni por ruta relativa", () => {
    const violations = findBoundaryViolations([
      file("src/labs/cine/a.tsx", 'import { b } from "@/labs/fatalista/b";'),
      file("src/labs/cine/c.tsx", 'import { d } from "../fatalista/d";'),
    ]);
    expect(violations).toHaveLength(2);
    expect(violations[0].reason).toMatch(/cine → fatalista/);
  });

  it("no deja que un laboratorio toque la base, la autenticación ni la API", () => {
    const violations = findBoundaryViolations([
      file(
        "src/labs/cine/a.ts",
        [
          'import { getDb } from "@/db";',
          'import { entries } from "@/db/schema";',
          'import { eq } from "drizzle-orm";',
          'import { createClient } from "@supabase/supabase-js";',
          'import { verify } from "@/lib/auth/session";',
          'import { POST } from "@/app/api/testimonials/route";',
        ].join("\n"),
      ),
    ]);
    expect(violations.map((v) => v.specifier)).toEqual([
      "@/db",
      "@/db/schema",
      "drizzle-orm",
      "@supabase/supabase-js",
      "@/lib/auth/session",
      "@/app/api/testimonials/route",
    ]);
  });

  it("no confunde un prefijo parecido con una carpeta prohibida", () => {
    expect(
      findBoundaryViolations([
        file("src/labs/cine/a.ts", 'import { x } from "@/lib/authors";'),
      ]),
    ).toEqual([]);
  });
});

// El test que de verdad protege el repo: recorre src/ entero.
describe("el repo", () => {
  it("respeta los límites entre el núcleo y los laboratorios", () => {
    const root = path.resolve(__dirname, "../../..");
    const files: SourceFile[] = readdirSync(path.join(root, "src"), {
      recursive: true,
      encoding: "utf8",
    })
      .filter((relative) => /\.(ts|tsx|js|jsx|mjs)$/.test(relative))
      // Este test lleva imports prohibidos escritos como ejemplos en strings.
      .filter((relative) => !relative.endsWith("boundaries.test.ts"))
      .map((relative) => {
        const repoPath = path.posix.join(
          "src",
          relative.split(path.sep).join("/"),
        );
        return {
          path: repoPath,
          source: readFileSync(path.join(root, repoPath), "utf8"),
        };
      });

    expect(files.length).toBeGreaterThan(0);
    expect(findBoundaryViolations(files)).toEqual([]);
  });
});
