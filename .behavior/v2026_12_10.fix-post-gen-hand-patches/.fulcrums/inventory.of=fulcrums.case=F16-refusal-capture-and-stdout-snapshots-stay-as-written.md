# F16 — a pre-extant refusal capture and the per-journey stdout snapshots stay as written

## .the fork
a reviewer asks to (a) unify the `[t5]` refusal capture with `asRefusalPortable`, and (b) cut the near-duplicate full-stdout snapshots of `[t7]`, `[t9]`, `[t10]`. options:
- (a) unify and trim in this round
- (b) leave `[t5]` as it came from `main`, and keep each journey's full stdout

## .taken
(b). `[t5]` cuts at a `stderr` echo and carries no metadata block, so it is a different shape from `[t6]` and `[t8]`; a change of it re-snaps a case this route did not write. each journey's full stdout shows its own `[KEPT]`, `[RENAMED]`, or `[GENERATED]` line in place among the rest, which a filtered snapshot would not. the repeated nameless `functions for ''` label is upstream `sql-schema-generator` output, for the wisher to take there.

## .rework
clean — one capture helper and a few trimmed snapshots; no code change.

## .confidence — 70%
a reviewer may rule a flat, common capture is owed. the shapes do differ, and the cost is a re-snap of an untouched case.

## .where
`src/contract/commands/generate.acceptance.test.ts`
