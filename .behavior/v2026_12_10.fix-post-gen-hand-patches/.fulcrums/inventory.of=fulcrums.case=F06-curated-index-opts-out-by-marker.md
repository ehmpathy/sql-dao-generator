# F06 — curated declarations index opts out by marker

## .the fork
`provision/schema/declarations/index.ts` is overwritten on every run, so a consumer who adds a hand-written schema loses it. options:
- (a) emit only `index.generated.ts`; the consumer owns `index.ts` — every extant consumer's `index.ts` goes stale silently on the next new dobj
- (b) skip `index.ts` when it lacks a generated header — every extant `index.ts` lacks one today, so same silent stale
- (c) always write `index.generated.ts` with the full list; write `index.ts` unless its first line is the curated marker. the generated `index.ts` header names the marker and shows the curated shape

## .taken
(c) — extant consumers see no change; a curator opts out in one line, and new dobjs still reach the schema via `index.generated.ts`.

plus a guard for the curator who never learned the marker: an unmarked `index.ts` that imports a module no dobj generates stops the run before any write, and the error prints the marker. a silent overwrite becomes a loud halt; a purely generated `index.ts` still rewrites freely.

## .rework
clean — the marker text and file name are two constants.

## .confidence — 65%
a marker is a convention a human must learn; the header that names it is the only discovery path. a config flag is the alternative, at the cost of one more config key.

## .where
`1.vision.yield.md` → patch 5.
