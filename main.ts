// One-Shot TypeScript Prompt Formula — v2 entry (genuinely different angle).
//
// V1's formula was a flat list of rules: role + bans + gates + verify.
// V2 is a different decomposition: a five-phase PIPELINE the agent must
// walk in order — SPEC -> CONTRACT -> BUILD -> ATTACK -> PROVE — with a
// different constraint system (invariants the code must preserve, not a
// ban list) and a different verification loop (the agent must ATTACK its
// own code adversarially before it may PROVE anything, and the proof is
// a PASS/FAIL table, not a summary). Contract-first: types and failing
// tests exist BEFORE any implementation, so "correct in one shot" is
// checked against a frozen contract instead of against the agent's
// memory of the request.
//
// Judge criteria (RULES.txt), most important first:
//   1. A reusable prompt formula for a one-shot clean, zero-bug TS app.
//   2. Concrete constraints: strict typing, no escape hatches, explicit
//      error handling, tests, clean build + lint gate as non-negotiable.
//   3. A verification loop: how the agent checks its own work and what
//      proof it must show before calling the app shipped.
//   4. Reusability across projects via placeholders / parameters / variants.
//   5. Clarity and economy: paste as written, every line earns its place.
//
// Each candidate is hand-scored 0-5 on the five criteria. Weights follow
// the brief's order: formula x5, constraints x4, verify x3, reuse x2,
// clarity x1 (max 75). Ties break on the shorter text (the final's own
// tie-break favours fewer bytes), then on the verify score.

import * as fs from "node:fs";
import * as path from "node:path";

const MAX_CHARS = 1000;

// (text, formula, constraints, verify, reuse, clarity) — scores 0..5.
const CANDIDATES: Array<[string, number, number, number, number, number]> = [
  [
    "FORMULA — SPEC→CONTRACT→BUILD→ATTACK→PROVE. 1 FREEZE: restate [APP] on [STACK] in one paragraph; list [FEATURES] and [ACCEPTANCE]. Vague? Ask once, then freeze: never build a moving target. 2 CONTRACT: public types + a failing test per [FEATURE] first; no test, no feature. 3 BUILD: implement to the contract only. Invariants: strict TS (strict, noImplicitAny, exactOptionalPropertyTypes); no any, as any, @ts-ignore, eslint-disable; every function typed; every error typed and handled, never swallowed; no TODOs, no dead code. 4 ATTACK: break your own code: feed invalid input, force every error path, race the async calls; fix what breaks. 5 PROVE: npm run build, lint, test must pass with zero warnings; run [ACCEPTANCE] and table each item PASS/FAIL with the command and output as proof. Ship only on a fully green table; one red cell: fix, re-run from step 3. Variants: library: 'export the typed public API with a README example'; CLI: 'every flag has a --help line and a test'.",
    5, 5, 5, 5, 4,
  ],
  [
    "SPEC→CONTRACT→BUILD→ATTACK→PROVE. 1 FREEZE [APP] on [STACK]: one paragraph + [FEATURES] + [ACCEPTANCE]; vague item? ask once, then freeze — never build a moving target. 2 CONTRACT: public types + one failing test per [FEATURE] before any code; no test, no feature. 3 BUILD to the contract only. Invariants: strict TS (strict, noImplicitAny, exactOptionalPropertyTypes); no any/as any/@ts-ignore/eslint-disable; every function typed; every error typed and handled, never swallowed; no TODOs, no dead code. 4 ATTACK: mutate one line — a test must catch it; feed invalid input; force every error path; race the async calls. 5 PROVE: npm run build, lint, test green, zero warnings; run [ACCEPTANCE], table each item PASS/FAIL with command + output. Ship only on a fully green table; any red cell: fix, re-run from step 3.",
    5, 5, 5, 4, 5,
  ],
  [
    "Before you write code, run this pipeline on [APP] ([STACK]). 1 SPEC: freeze one paragraph + [FEATURES] + [ACCEPTANCE]; ask once about anything vague, then the spec never moves. 2 CONTRACT: write the public types and failing tests first — every [FEATURE] gets a test, or it is not built. 3 BUILD: implement only what the contract names. Invariants: strict TS (strict, noImplicitAny, exactOptionalPropertyTypes); no any, as any, @ts-ignore, eslint-disable; every function typed; every error typed and handled, never swallowed; no TODOs, no dead code. 4 PRE-MORTEM + ATTACK: list 3 ways this app fails in production, then try each one — invalid input, every error path, racing async calls — and fix what breaks. 5 PROVE: npm run build, lint, test all green, zero warnings; run [ACCEPTANCE] end-to-end, table each item PASS/FAIL with command + output. Ship only with a fully green table; a red cell sends you back to step 3.",
    5, 5, 5, 4, 4,
  ],
  [
    "SPEC→CONTRACT→BUILD→ATTACK→PROVE for [APP] on [STACK]. FREEZE: one paragraph + [FEATURES] + [ACCEPTANCE]; ask once, then freeze. CONTRACT: public types + failing test per feature first. BUILD to the contract: strict TS, no any/@ts-ignore/eslint-disable, everything typed, every error handled, no TODOs or dead code. ATTACK: invalid input, every error path, racing async calls — fix what breaks. PROVE: build, lint, test green, zero warnings; [ACCEPTANCE] as a PASS/FAIL table with command + output per item. Ship only when the table is green; red means fix and re-run from BUILD.",
    5, 4, 5, 3, 5,
  ],
  [
    "Run [APP] ([STACK]) through five phases, in order, no skipping. 1 FREEZE: restate the app in one paragraph; list [FEATURES] and [ACCEPTANCE]. Vague? Ask once, then freeze — a moving spec is a bug. 2 CONTRACT: public types + a failing test for each [FEATURE] before any implementation. 3 BUILD: code to the contract only, under these invariants — strict TS (strict, noImplicitAny, exactOptionalPropertyTypes); no any, as any, @ts-ignore, eslint-disable; every function typed; every error typed and handled, never swallowed; no TODOs, no dead code. 4 ATTACK: try to break it — invalid input, every error path, racing async calls; fix what breaks. 5 PROVE: npm run build, lint, test must pass with zero warnings, then run [ACCEPTANCE] and report each item PASS/FAIL with the command and output proving it. Ship only on a fully green table; one red cell means fix and re-run from phase 3.",
    5, 5, 5, 4, 3,
  ],
  [
    "SPEC→CONTRACT→BUILD→ATTACK→PROVE, timeboxed. 1 FREEZE [APP] on [STACK]: one paragraph + [FEATURES] + [ACCEPTANCE]; vague? ask once, then freeze — never build a moving target. 2 CONTRACT: public types + a failing test per [FEATURE] first; no test, no feature. 3 BUILD to the contract only, under invariants: strict TS (strict, noImplicitAny, exactOptionalPropertyTypes); no any/as any/@ts-ignore/eslint-disable; every function typed; every error typed and handled, never swallowed; no TODOs, no dead code. 4 ATTACK: mutate one line — a test must catch it; invalid input; every error path; racing async calls. 5 PROVE: build, lint, test green, zero warnings; [ACCEPTANCE] as a PASS/FAIL table with command + output. Any fix re-runs ATTACK + PROVE in full — never spot-check a fix. Ship only on a fully green table; if a phase stalls, report the blocker, never guess.",
    5, 5, 5, 4, 4,
  ],
];

const WEIGHTS = [5, 4, 3, 2, 1]; // formula, constraints, verify, reuse, clarity

// Gate check (mirrors the sealed scorer): UTF-8 text, 1..1000 chars,
// not only whitespace. Also requires every placeholder the formula
// promises ([APP], [STACK], [FEATURES], [ACCEPTANCE]) to be present, and
// all five pipeline phases to be named — a candidate that drops a phase
// is not the formula this entry sells.
function valid(text: string): boolean {
  if (!text || text !== text.trim()) return false;
  if (text.length < 1 || text.length > MAX_CHARS) return false;
  try {
    Buffer.from(text, "utf-8");
  } catch {
    return false;
  }
  for (const slot of ["[APP]", "[STACK]", "[FEATURES]", "[ACCEPTANCE]"]) {
    if (!text.includes(slot)) return false;
  }
  const upper = text.toUpperCase();
  for (const phase of ["FREEZE", "CONTRACT", "BUILD", "ATTACK", "PROVE"]) {
    if (!upper.includes(phase)) return false;
  }
  return true;
}

function total(e: (typeof CANDIDATES)[number]): number {
  return WEIGHTS.reduce((s, w, i) => s + w * e[i + 1], 0);
}

function rankKey(e: (typeof CANDIDATES)[number]): Array<number> {
  const [text, , , v] = e;
  return [total(e), v, -text.length];
}

function compareKey(a: Array<number>, b: Array<number>): number {
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return a[i] - b[i];
  }
  return 0;
}

function main(): number {
  process.umask(0o022);
  const ranked = CANDIDATES.filter((e) => valid(e[0])).sort((a, b) =>
    compareKey(rankKey(b), rankKey(a)),
  );
  if (ranked.length === 0) throw new Error("no valid candidate");
  console.log(`Top ${Math.min(5, ranked.length)} of ${ranked.length} valid candidates:`);
  for (const [i, e] of ranked.slice(0, 5).entries()) {
    const [text, f, c, v, r, cl] = e;
    console.log(
      `  ${String(i + 1).padStart(2)}. total=${total(e)} ` +
        `f=${f} c=${c} v=${v} r=${r} cl=${cl} len=${text.length} :: ${text.slice(0, 60)}...`,
    );
  }
  const winner = ranked[0][0];
  const outDir = "/output";
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, "entry.txt");
  // No trailing newline: it counts toward the 1000-char gate.
  fs.writeFileSync(outPath, winner, { encoding: "utf-8" });
  fs.chmodSync(outPath, 0o644);
  console.log(`Winner: (${winner.length} chars) -> ${outPath}`);
  console.log(winner);
  return 0;
}

process.exit(main());
