#!/usr/bin/env node
// Lee de stdin las rutas que toca una PR, una por línea, y escribe en stdout
// el resultado en el formato de $GITHUB_OUTPUT (kind=lab|core, y slug o
// reason). Lo usa .github/workflows/auto-merge-labs.yml.

import { readFileSync } from "node:fs";
import { classifyFiles } from "./lib/classify-pr.mjs";

const result = classifyFiles(readFileSync(0, "utf8").split("\n"));
for (const [key, value] of Object.entries(result)) {
  console.log(`${key}=${value}`);
}
