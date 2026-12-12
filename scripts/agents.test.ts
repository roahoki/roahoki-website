import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// Los subagentes de .claude/agents/ son configuración que Claude Code lee sin
// avisar si algo está mal: un modelo mal escrito o una herramienta de más pasan
// en silencio. Este test es su verificación.

const AGENTS_DIR = path.resolve(__dirname, "../.claude/agents");
const MODELS = ["haiku", "sonnet", "opus", "inherit"];
const KNOWN_TOOLS = ["Read", "Edit", "Write", "Grep", "Glob", "Bash"];
// Los que revisan no pueden cambiar lo que revisan.
const READ_ONLY = ["explorer", "reviewer", "visual-qa"];

function frontmatter(source: string): Record<string, string> {
  const match = source.match(/^---\n([\s\S]*?)\n---\n/);
  if (!match) return {};
  return Object.fromEntries(
    match[1].split("\n").map((line) => {
      const colon = line.indexOf(":");
      return [line.slice(0, colon).trim(), line.slice(colon + 1).trim()];
    }),
  );
}

const agents = readdirSync(AGENTS_DIR)
  .filter((file) => file.endsWith(".md"))
  .map((file) => ({
    file,
    meta: frontmatter(readFileSync(path.join(AGENTS_DIR, file), "utf8")),
  }));

describe(".claude/agents", () => {
  it("tiene los cuatro subagentes del framework", () => {
    expect(agents.map((agent) => agent.meta.name).sort()).toEqual([
      "explorer",
      "implementer",
      "reviewer",
      "visual-qa",
    ]);
  });

  it.each(agents)("$file está bien declarado", ({ file, meta }) => {
    expect(meta.name).toBe(file.replace(/\.md$/, ""));
    expect(meta.description?.length).toBeGreaterThan(40);
    expect(MODELS).toContain(meta.model);
    const tools = meta.tools.split(",").map((tool) => tool.trim());
    for (const tool of tools) expect(KNOWN_TOOLS).toContain(tool);
    if (READ_ONLY.includes(meta.name)) {
      expect(tools).not.toContain("Edit");
      expect(tools).not.toContain("Write");
    }
  });
});
