# F07 — the empty `for ''` label in the generate stdout stays an upstream line

## .the fork
- a: leave the line, which sql-schema-generator prints, and name it in the pr body
- b: mask or rewrite that line in this repo's acceptance snapshot

## .taken
a.

## .why
- the label is the dependency's own stdout; 14 of 16 lines read the same on `main`
- b hides the class in this repo's snapshot and leaves the source defect, so a consumer still sees an empty label
- this fix adds two lines through two new example objects, not a new defect

## .rework
clean — a fix upstream, then a resnap.

## .confidence
85%.

## .where
`src/contract/commands/__snapshots__/generate.acceptance.test.ts.snap`.

## .verdict
open — for the wisher at the end.
