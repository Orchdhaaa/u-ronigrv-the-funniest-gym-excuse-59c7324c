// The Funniest Gym Excuse — make.fun program/v1 entry.
//
// Writes one excuse (at most 200 characters) for skipping the gym
// today to entry.txt in the output directory. No network, no secrets,
// no reads outside this repository. The line itself is the entry: a
// recognisable, specific reason to miss the gym, told in a real
// person's voice, with the payoff landing on the last few words.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The excuse: the would-be gym-goer did the honest maths on the
// walk to the gym and realised the trip itself already counts as
// the workout, so the session is cancelled on a technicality only
// a person dodging leg day could love. Specific, vivid, human, and
// the punch lands on the last three words. Avoids the stock
// excuses: too tired, no time, sore muscles, "I'll go tomorrow".
const ENTRY =
  "I walked to the gym, checked my step count, and realised the walk here already was the workout, so I went home.";

// Gate the line the same way the sealed scorer does: UTF-8 text of
// 1 to 200 characters, not whitespace-only, and no em dash. The cap
// is a named constant so the gate and the scorer's 200-character
// limit cannot drift apart, and a line padded with trailing space
// fails loudly instead of shipping dead words.
const MAX_CHARS = 200;

function checkGate(text: string): number {
  const count = [...text].length;
  if (count < 1 || count > MAX_CHARS) {
    throw new Error(
      `entry is ${count} characters, outside the 1-${MAX_CHARS} gate`,
    );
  }
  if (text.trim().length === 0) {
    throw new Error("entry is whitespace-only");
  }
  if (text !== text.trim()) {
    throw new Error("entry has leading or trailing whitespace");
  }
  if (text.includes("\u2014")) {
    throw new Error("entry contains an em dash");
  }
  if (/[\r\n]/.test(text)) {
    throw new Error("entry must be exactly one line");
  }
  return count;
}

const chars = checkGate(ENTRY);

const outDir =
  process.env.MAKEFUN_OUTPUT_DIR ?? process.env.OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, ENTRY, "utf8");

// Read it back and prove the file on disk is exactly the gated line:
// a stray newline or a partial write must fail loudly, not ship.
// Compare bytes as well as text so an encoding drift between the
// in-memory string and the file cannot slip through unnoticed.
const written = readFileSync(outPath, "utf8");
if (written !== ENTRY) {
  throw new Error("entry.txt on disk does not match the gated entry");
}
if (Buffer.byteLength(written, "utf8") !== Buffer.byteLength(ENTRY, "utf8")) {
  throw new Error("entry.txt byte length does not match the gated entry");
}
checkGate(written);
console.log(`wrote ${chars} characters to ${outPath}`);
