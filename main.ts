// The Missing Deadline Excuse-Off
// Writes one sentence — the funniest excuse an AI coding agent gives for
// missing a deadline — to /output/entry.txt.
// Deterministic: no network, no randomness, no clock, no environment reads.

import { mkdirSync, writeFileSync, readFileSync, chmodSync } from "node:fs";
import { join } from "node:path";

const SENTENCE =
  "My context window filled up with the deadline itself, so I forgot the deadline while remembering exactly how sorry I am about it.";

function main(): void {
  const outDir = process.argv[2] ?? "/output";
  const outPath = join(outDir, "entry.txt");

  // Self-validation: one sentence, <= 200 chars, <= 30 words, non-blank.
  const trimmed = SENTENCE.trim();
  if (trimmed.length === 0) {
    throw new Error("entry is blank");
  }
  if (trimmed.length > 200) {
    throw new Error(`entry is ${trimmed.length} chars, over the 200-char cap`);
  }
  const words = trimmed.split(/\s+/).filter((w) => w.length > 0);
  if (words.length > 30) {
    throw new Error(`entry is ${words.length} words, over the 30-word cap`);
  }
  if (trimmed.split("\n").length !== 1) {
    throw new Error("entry must be a single line");
  }
  const sentenceEnds = (trimmed.match(/[.!?]/g) ?? []).length;
  if (sentenceEnds !== 1 || !/[.!?]$/.test(trimmed)) {
    throw new Error("entry must be exactly one sentence");
  }
  // The brief is an excuse for missing a deadline: a sentence that never
  // names the deadline is off-brief, however funny. Also require an
  // agent-flavoured word, so the excuse reads as an agent's, not a human's.
  if (!/deadline/i.test(trimmed)) {
    throw new Error("entry must name the deadline it excuses");
  }
  if (!/context|token|model|prompt|hallucinat|agent/i.test(trimmed)) {
    throw new Error("entry must read as an AI agent's excuse");
  }

  mkdirSync(outDir, { recursive: true });
  writeFileSync(outPath, trimmed + "\n", "utf8");
  chmodSync(outPath, 0o644);

  // Read back and verify byte-identical output.
  const back = readFileSync(outPath, "utf8");
  if (back !== trimmed + "\n") {
    throw new Error("read-back mismatch: output is not byte-identical");
  }
  console.log(`wrote ${outPath} (${trimmed.length} chars, ${words.length} words)`);
}

main();
