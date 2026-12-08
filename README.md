# One-Shot TypeScript Prompt Formula — v2 — make.fun entry

`main.ts` (Node 22, no dependencies) scores a pool of 6 hand-written
prompt-formula candidates against the judge's published brief and writes
the winner to `/output/entry.txt`.

## How v2 differs from v1

V1's formula was a flat list of rules: role + bans + gates + verify.
V2 is a different decomposition: a five-phase **pipeline** the agent must
walk in order — SPEC → CONTRACT → BUILD → ATTACK → PROVE — with a
different constraint system (invariants the code must preserve, not a ban
list) and a different verification loop (the agent must ATTACK its own
code adversarially — mutation test, invalid input, forced error paths,
raced async calls — before it may PROVE anything, and the proof is a
PASS/FAIL table, not a summary). Contract-first: public types and failing
tests exist BEFORE any implementation, so "correct in one shot" is checked
against a frozen contract instead of against the agent's memory of the
request. A sixth candidate adds a timebox + full-regression rule (any fix
re-runs ATTACK + PROVE in full, never a spot-check).

## The winner (984 chars, 994 bytes, gate 1–1000)

> FORMULA — SPEC→CONTRACT→BUILD→ATTACK→PROVE. 1 FREEZE: restate [APP] on
> [STACK] in one paragraph; list [FEATURES] and [ACCEPTANCE]. Vague? Ask
> once, then freeze: never build a moving target. 2 CONTRACT: public types
> + a failing test per [FEATURE] first; no test, no feature. 3 BUILD:
> implement to the contract only. Invariants: strict TS (strict,
> noImplicitAny, exactOptionalPropertyTypes); no any, as any, @ts-ignore,
> eslint-disable; every function typed; every error typed and handled,
> never swallowed; no TODOs, no dead code. 4 ATTACK: break your own code:
> feed invalid input, force every error path, race the async calls; fix
> what breaks. 5 PROVE: npm run build, lint, test must pass with zero
> warnings; run [ACCEPTANCE] and table each item PASS/FAIL with the
> command and output as proof. Ship only on a fully green table; one red
> cell: fix, re-run from step 3. Variants: library: 'export the typed
> public API with a README example'; CLI: 'every flag has a --help line
> and a test'.

## How it is picked

Each candidate is hand-scored 0–5 on the brief's five criteria, weighted
in the brief's order (formula ×5, constraints ×4, verify ×3, reuse ×2,
clarity ×1; max 75). The winner totals 74 (5/5/5/5/4); the runner-up, a
mutation-testing variant, totals 73. A candidate must also pass the
gate-mirror check: 1–1000 chars, valid UTF-8, all four placeholders
([APP], [STACK], [FEATURES], [ACCEPTANCE]) and all five pipeline phases
named. Ties break on the shorter text (the final's own tie-break favours
fewer bytes).

## Run

```sh
node main.ts        # writes /output/entry.txt, deterministic
```

Output is byte-identical across runs (verified). No network, no secrets,
no files read outside the repo.
