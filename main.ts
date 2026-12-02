// Rooftop Sprouts - handover program for make.fun (Node 22, stdlib only).
// The playable game is the static bundle in game/ (open game/index.html in a
// desktop browser, fully offline). This program publishes that bundle: it
// mirrors game/ and screenshots/ into the output directory chosen by
// MAKEFUN_OUTPUT_DIR (falling back to /output) and then asks the vendored
// make.fun helper to summarise the result as dossier.json for the judges.
// Quick local trial:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError, type DossierCaps } from "./vendor/makefun-game.ts";

const rootDir = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Mirror the two payload folders into the output directory.
mkdirSync(outputDir, { recursive: true });
cpSync(join(rootDir, "game"), join(outputDir, "game"), { recursive: true });
mkdirSync(join(outputDir, "screenshots"), { recursive: true });
if (existsSync(join(rootDir, "screenshots"))) {
  cpSync(join(rootDir, "screenshots"), join(outputDir, "screenshots"), { recursive: true });
}

// Limits mirrored from the scorer: generous text budget, at most four
// screenshots of 256 KiB each, and the usual game-tree size ceilings.
const limits: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(outputDir, limits);
  writeFileSync(join(outputDir, "dossier.json"), dossier);
  console.log("Rooftop Sprouts: dossier.json written to " + outputDir);
} catch (err) {
  if (err instanceof DossierError) {
    console.error("Rooftop Sprouts: entry refused - " + err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
