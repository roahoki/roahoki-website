// Decide si una PR es de laboratorio (se mergea sola con la CI en verde) o de
// núcleo (la revisa Joaquín). La regla está en CLAUDE.md, "Revisión según el
// riesgo": es de laboratorio solo si todos sus archivos están dentro de las
// carpetas de un mismo laboratorio o de project-guide/inspo/.

const LAB_ROOTS = ["src/app/(labs)/", "src/labs/", "public/labs/"];
const INSPO_ROOT = "project-guide/inspo/";

/** El slug si la ruta está dentro de la carpeta de un laboratorio. */
function labSlug(filePath) {
  for (const root of LAB_ROOTS) {
    if (!filePath.startsWith(root)) continue;
    const rest = filePath.slice(root.length);
    // `src/labs/README.md` está en la raíz, no dentro de un laboratorio.
    const slash = rest.indexOf("/");
    return slash > 0 ? rest.slice(0, slash) : null;
  }
  return null;
}

/**
 * Recibe todas las rutas que toca la PR, incluidas las de origen de los
 * archivos renombrados: mover algo del núcleo a un laboratorio también toca el
 * núcleo.
 */
export function classifyFiles(paths) {
  const files = paths.map((p) => p.trim()).filter(Boolean);
  if (files.length === 0) {
    return { kind: "core", reason: "la PR no tiene archivos" };
  }

  const slugs = new Set();
  for (const file of files) {
    if (file.startsWith(INSPO_ROOT)) continue;
    const slug = labSlug(file);
    if (slug === null) {
      return { kind: "core", reason: `toca ${file}, fuera de un laboratorio` };
    }
    slugs.add(slug);
  }

  if (slugs.size > 1) {
    return {
      kind: "core",
      reason: `toca más de un laboratorio (${[...slugs].sort().join(", ")})`,
    };
  }

  const [slug] = slugs;
  return { kind: "lab", slug: slug ?? "inspo" };
}
