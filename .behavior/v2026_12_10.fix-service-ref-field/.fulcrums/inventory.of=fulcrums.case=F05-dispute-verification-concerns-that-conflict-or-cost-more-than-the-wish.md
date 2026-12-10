# fulcrum F05 — dispute verification concerns that conflict, or cost more than the wish

## .the fork
four peer concerns at stone 5.3 (round i001) ask for work I best-guess to dispute:
- r3 blocker.1: run the generated dao against a real postgres (apply the schema, insert a null and a present fk, call `findById`)
- r3 nitpick.1: the readme says the generated code is "tested against `helpful-errors@1.7.5`", yet no test loads it
- r2 blocker.2 and r4 nitpick.5: snapshot the stdout and stderr of `[t6]` (the `generate` run on the nullable-ref config)
- r6 blocker.1: the stdout snapshots of `[t2]` and `[t4]` print twelve lines `for ''` with an empty resource name

- A: do each in this pr
- B: dispute each, with the evidence

## .taken
B.
- **real postgres (r3).** the defect of #52 is a runtime guard on a cast, and that is now run: acceptance `[t6]` imports the written cast and calls it with a null and a present fk (`null` and `{ uuid }`), and it turns red under the pre-#65 key (4 failed). what a real database adds is the claim that the find-by query selects the column the cast reads; the find-by and view cases clamp that claim on text. a database hop needs the `Shipment` fixture generated into the example project's committed daos, a schema applied through sql-schema-control, and a write path (the upsert is #55's); it touches the snapshots of every other dao of the project. that is a route of its own, caught in the dream.
- **"tested against helpful-errors" (r3).** the claim is substantiated now: the executed cast loads `.generated/casts.ts`, which imports `helpful-errors`, so a run in `[t6]` fails with module-not-found if the package is absent. the readme text stays.
- **stdout of `[t6]` (r2, r4).** `generate`'s stdout is the contract `[t2]` already snaps; the nullable-ref run differs only in the list of files. a snapshot of it would add twelve more `for ''` lines, the blemish r6 raises against the same output. the case instead asserts the stdout reports `[GENERATED]` and the stderr carries no `ConstraintError`.
- **`for ''` lines (r6).** the lines pre-date this route (they sit in the `[t2]` and `[t4]` entries this route does not touch) and come from the `sql-schema-generator` step of the pipeline, a dependency's log; the fix belongs there. caught as a reseed dream.

## .rework
clean: each is additive and later; none is built on.

## .confidence
70%. the residual: a reviewer may read the executed cast as short of "real postgres", and may treat the `for ''` blemish as a gate on any snapshot of the output.

## .where
`5.3.verification.yield.md` · round i001 given files r2, r3, r4, r6 · `generate.acceptance.test.ts` `[t6]`

## .verdict
awaited.
