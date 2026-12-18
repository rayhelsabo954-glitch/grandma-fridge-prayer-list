// Grandma's Funniest One-Liner — writes one grandma text to /output/entry.txt.
// Judge weighs: really a text a grandma would send, joke lands in one read,
// her voice, and freshness. Cap: 120 characters.
//
// Draft pool from planning (caps/reply-all, food guilt, tech confusion,
// sweet-but-savage, church/bingo), scored below on grandma-voice markers,
// a late punchline, and one-read length. The winner is written out.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const candidates: string[] = [
  "EVERYONE PLEASE DELETE THIS. I WAS ONLY ASKING DOROTHY ABOUT HER HIP. LOVE, GRANDMA",
  "I made a whole lasagna for your visit and you got engaged instead. It's fine. It's staying out. Love you.",
  "So proud of you honey. I told everyone. Also I told them about the tattoo. They're praying.",
  "Father O'Malley asked about you at bingo. I said you were busy sinning. I won $40. Love Grandma.",
  "Honey, I showed your dating profile to the prayer group. We swiped right and prayed. Love, Grandma",
  "I put your photo on the fridge and the prayer list, honey. One of them has to work. Love, Grandma",
  // Final-review revision: parallel fridge/prayer-list setup, and the vague
  // "has to work" sharpened to her actual agenda — getting you married.
  "Photo's on my fridge, name's on the prayer list, honey. One of them has to get you married. Love, Grandma",
];

// Grandma-voice markers: sign-off, endearment, church/food/bingo world.
const voiceMarkers = ["Love, Grandma", "Love Grandma", "honey", "pray", "bingo", "fridge", "lasagna"];
// Freshness markers: her world colliding with the grandkid's world.
const freshMarkers = ["get you married", "DELETE THIS", "tattoo"];
// Crowded tropes: dating-app grandma jokes are the obvious first idea in a
// field like this, so freshness scoring discounts them.
const crowdedMarkers = ["dating profile", "swiped right"];

function score(line: string): number {
  const chars = [...line].length;
  if (chars === 0 || chars > 120 || line.trim().length === 0) return -Infinity;
  let s = 0;
  for (const m of voiceMarkers) if (line.includes(m)) s += 2;
  for (const m of freshMarkers) if (line.includes(m)) s += 3;
  for (const m of crowdedMarkers) if (line.includes(m)) s -= 2;
  // One-read sweet spot: long enough for setup + punch, short enough to land.
  if (chars >= 85 && chars <= 110) s += 2;
  // Punchline late: a short final beat after the last-but-one period.
  const beats = line.split(". ").filter(Boolean);
  if (beats.length >= 3) s += 1;
  return s;
}

const ranked = candidates
  .map((line) => ({ line, s: score(line) }))
  .sort((a, b) => b.s - a.s);
const line = ranked[0].line;

if ([...line].length > 120 || line.trim().length === 0) {
  throw new Error(`entry line out of bounds: ${[...line].length} chars`);
}
if (line.includes("\n")) throw new Error("entry must be a single line");

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), line + "\n", { encoding: "utf8", mode: 0o644 });
console.log(`${[...line].length} chars: ${line}`);
