// Lumenfall hand-in program.
//
// The game itself lives in game/ as static files (index.html plus its ES
// modules and stylesheet); nothing here runs the game. This entrypoint's one
// job is to hand that folder to the grader exactly as the bounty asks:
// mirror game/ and screenshots/ into the output directory, then let the
// vendored dossier builder summarise what was handed in. The dossier has to
// match, byte for byte, what the gate rebuilds from the same folders, so the
// caps below are the scorer's caps, not a matter of taste.
//
// Locally:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// To play:  node serve.ts   (then open http://localhost:8080)

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const GAME_TITLE = 'Lumenfall';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const scorerCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function requireDirectory(path: string, label: string): void {
  if (!existsSync(path) || !statSync(path).isDirectory()) {
    throw new Error(`${GAME_TITLE}: ${label} is missing at ${path}; nothing to hand in`);
  }
}

interface MirrorReport {
  files: number;
  bytes: number;
}

function tallyTree(dir: string): MirrorReport {
  let files = 0;
  let bytes = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      const sub = tallyTree(path);
      files += sub.files;
      bytes += sub.bytes;
    } else if (entry.isFile()) {
      files += 1;
      bytes += statSync(path).size;
    }
  }
  return { files, bytes };
}

function mirrorFolder(name: string): MirrorReport {
  const from = join(repoRoot, name);
  const to = join(outputDir, name);
  requireDirectory(from, `${name}/`);
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true });
  return tallyTree(to);
}

function preflight(): void {
  const indexPage = join(repoRoot, 'game', 'index.html');
  if (!existsSync(indexPage) || !statSync(indexPage).isFile()) {
    throw new Error(`${GAME_TITLE}: game/index.html is missing; the browser would have nothing to open`);
  }
  const shots = readdirSync(join(repoRoot, 'screenshots')).filter((name) => !name.startsWith('.'));
  if (shots.length === 0) {
    throw new Error(`${GAME_TITLE}: screenshots/ is empty; the judge needs a cover image`);
  }
  for (const shot of shots) {
    if (!/\.(png|jpe?g)$/i.test(shot)) {
      throw new Error(`${GAME_TITLE}: screenshots/${shot} is not a PNG or JPEG`);
    }
  }
}

function handIn(): void {
  preflight();
  mkdirSync(outputDir, { recursive: true });
  const gameReport = mirrorFolder('game');
  const shotReport = mirrorFolder('screenshots');

  let dossier: string;
  try {
    dossier = buildDossier(outputDir, scorerCaps);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`${GAME_TITLE}: dossier refused: ${err.message}`);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(
    `${GAME_TITLE} handed in: game/ (${gameReport.files} files, ${gameReport.bytes} bytes), ` +
      `screenshots/ (${shotReport.files} files, ${shotReport.bytes} bytes), ` +
      `dossier.json (${Buffer.byteLength(dossier)} bytes)`,
  );
}

handIn();
