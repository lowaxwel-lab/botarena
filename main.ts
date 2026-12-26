// BotArena submission entrypoint, written for this entry.
//
// BotArena is a static browser app: two autonomous bidding bots duel over
// thirty delivery orders, every order is played twice with the seats
// swapped, and a fixed seed makes the whole match replayable bit for bit.
// The app itself lives in game/index.html and needs no network access.
//
// This program only packages the entry. It stages the app and its four
// screenshots into the output directory, then asks the vendored make.fun
// library to summarise that staged tree as dossier.json for the judge.
//
// Local check, from this directory:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// The grader runs the same file with /output as the destination instead.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

// Resolve everything relative to this file so the entry works from any
// working directory the grader chooses to launch it in.
const entryDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Stage the playable app first, then the screenshots beside it. The cover
// is simply the first screenshot in name order, so the numbering in the
// filenames is what puts the live duel in front of the judge.
mkdirSync(outputDir, { recursive: true });
cpSync(join(entryDir, 'game'), join(outputDir, 'game'), { recursive: true });

const shotsSource = join(entryDir, 'screenshots');
const shotsTarget = join(outputDir, 'screenshots');
mkdirSync(shotsTarget, { recursive: true });
if (existsSync(shotsSource)) {
  cpSync(shotsSource, shotsTarget, { recursive: true });
}

// The caps mirror the bounty gate: a 160 KiB text budget for the dossier,
// at most four screenshots of 256 KiB each, and a game tree bounded so the
// whole output stays inside the grader's entry limit.
const gateCaps: DossierCaps = {
  text_max_bytes: 160 * 1024,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(outputDir, gateCaps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`BotArena dossier written (${dossier.length} bytes).`);
} catch (error) {
  if (error instanceof DossierError) {
    // A refusal means the entry breaks a gate rule; surface the library's
    // own explanation and fail the run instead of handing in a partial
    // package with no dossier.
    console.error(`BotArena entry refused: ${error.message}`);
    process.exitCode = 1;
  } else {
    throw error;
  }
}
