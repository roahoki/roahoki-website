import { execFileSync } from "node:child_process";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { classifyFiles } from "./classify-pr.mjs";

describe("classifyFiles", () => {
  it("es de laboratorio si todo está en las carpetas de uno solo", () => {
    expect(
      classifyFiles([
        "src/app/(labs)/cine/page.tsx",
        "src/app/(labs)/cine/layout.tsx",
        "src/labs/cine/poster.tsx",
        "src/labs/cine/README.md",
        "public/labs/cine/telon.webp",
      ]),
    ).toEqual({ kind: "lab", slug: "cine" });
  });

  it("suma las notas de inspiración a un laboratorio", () => {
    expect(
      classifyFiles([
        "src/labs/cine/a.tsx",
        "project-guide/inspo/lusion.co.md",
      ]),
    ).toEqual({ kind: "lab", slug: "cine" });
  });

  it("una PR solo de inspiración también se mergea sola", () => {
    expect(classifyFiles(["project-guide/inspo/lusion.co.md"])).toEqual({
      kind: "lab",
      slug: "inspo",
    });
  });

  it("es de núcleo si toca cualquier archivo fuera de un laboratorio", () => {
    for (const outside of [
      "package.json",
      "pnpm-lock.yaml",
      "CLAUDE.md",
      ".claude/settings.json",
      ".github/workflows/ci.yml",
      "src/components/entry-card.tsx",
      "project-guide/TODO.md",
      "scripts/lib/classify-pr.mjs",
    ]) {
      const result = classifyFiles(["src/labs/cine/a.tsx", outside]);
      expect(result.kind, outside).toBe("core");
    }
  });

  it("es de núcleo si toca dos laboratorios", () => {
    expect(
      classifyFiles(["src/labs/cine/a.tsx", "src/labs/fatalista/b.tsx"]),
    ).toEqual({
      kind: "core",
      reason: "toca más de un laboratorio (cine, fatalista)",
    });
  });

  it("un archivo en la raíz de las carpetas de laboratorios es núcleo", () => {
    expect(classifyFiles(["src/labs/README.md"]).kind).toBe("core");
  });

  it("no confunde una carpeta con nombre parecido", () => {
    expect(classifyFiles(["src/labsx/cine/a.tsx"]).kind).toBe("core");
    expect(classifyFiles(["src/app/labs/cine/page.tsx"]).kind).toBe("core");
  });

  it("una PR sin archivos es núcleo", () => {
    expect(classifyFiles(["", "  "]).kind).toBe("core");
  });
});

describe("scripts/classify-pr.mjs", () => {
  it("escribe el resultado en el formato de $GITHUB_OUTPUT", () => {
    const output = execFileSync(
      "node",
      [path.resolve(__dirname, "../classify-pr.mjs")],
      { input: "src/labs/cine/a.tsx\nsrc/labs/cine/b.tsx\n", encoding: "utf8" },
    );
    expect(output).toBe("kind=lab\nslug=cine\n");
  });
});
