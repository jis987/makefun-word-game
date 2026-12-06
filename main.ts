// Letterfall — the hand-in program for make.fun's word game bounty.
//
// It takes the repository's own files — the playable game under game/
// and the screenshots under screenshots/ — copies them into the
// output directory, and writes /output/dossier.json with buildDossier
// from the kit's vendor/makefun-game.ts, exactly as the scorer
// re-derives it. Standard library only, no network, no install; two
// runs over the same repository write the same bytes.
import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

// Refuse to hand in a half-empty output directory: both halves of the
// entry must be present in the repository before anything is copied.
for (const part of ["game", "screenshots"]) {
  if (!existsSync(join(repoRoot, part))) {
    throw new Error(`Letterfall: ${part}/ is missing from the repository`);
  }
}
if (!existsSync(join(repoRoot, "game", "index.html"))) {
  throw new Error("Letterfall: game/index.html is missing from the repository");
}

mkdirSync(outDir, { recursive: true });
cpSync(join(repoRoot, "game"), join(outDir, "game"), { recursive: true });
cpSync(join(repoRoot, "screenshots"), join(outDir, "screenshots"), {
  recursive: true,
});

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outDir, "dossier.json"), dossier);

// Self-check: the dossier must be deterministic — re-deriving it from
// the same output directory has to give the same bytes, or the entry
// would fail the scorer's byte-for-byte comparison. Catch that here
// instead of on the server.
const rederived = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
if (!Buffer.from(dossier).equals(Buffer.from(rederived))) {
  throw new Error("Letterfall: dossier is not deterministic across derivations");
}
console.log(`Letterfall: wrote ${join(outDir, "dossier.json")} (${dossier.length} bytes)`);
