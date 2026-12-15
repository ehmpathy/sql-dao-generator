# F10 — the database round trip is proven at stone 5.3, not at 5.1

## .the fork
`ergo-friction-hazards` and `behavior-intent-coverage` ask for a real-database test of the generated upsert, find, and cast now, in stone 5.1.
- (a) the route's verification stone (5.3) runs the integration and acceptance tests, with keyrack and the test database
- (b) add them in 5.1

## .taken
(a).

## .why
the route splits the work: 5.1 executes the vision and proves each definer's output as text; 5.3 verifies against a live database. the yield lists the open todo and names its stone, so the debt is visible and owned. a test written in 5.1 would run in 5.3 anyway.

## .rework
clean: the tests are additions, with no change to code.

## .confidence — 75%
the strictness philosophy treats a deferral as a lie; the defense is that the route fixes where the proof is owed, and the stone cannot pass without it.

## .where
`5.1.execution.from_vision.yield.md`; the route's `5.3` stone

## .at stone 5.3 — the promise is kept
the first attempt read the harness wrong and called the database unreachable; `npm run start:testdb` starts a real postgres on port 7821, and the repo's own integration suite already runs against it.
- `src/domain.operations/commands/generate.external.integration.test.ts` generates the external fixture, applies its table, upsert function, and view into a schema of its own, and runs them against the live server.
- proven live: no table for the external entity; a uuid no table here owns is accepted (no foreign key) and reads back; a null ref upserted twice keeps one record and reads back as null.
- not run live: the by-unique refusal (a unit test runs the generated guard) and the cast (a snapshot plus the unit test), which are code paths that touch no sql.

## .verdict
— kept at 5.3.
