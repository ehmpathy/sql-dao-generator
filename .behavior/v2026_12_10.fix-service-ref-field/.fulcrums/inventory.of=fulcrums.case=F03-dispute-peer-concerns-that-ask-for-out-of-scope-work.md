# fulcrum F03 — dispute peer concerns that ask for out-of-scope work

## .the fork
four peer concerns (round i001, stone 5.1) ask for work beyond this wish:
- r9 blocker.1: stand up postgres so `generate.integration.test.ts` goes green
- r9 nitpick.1: snapshot the find-by, upsert, and other generated files of the new fixture
- r8 nitpick.2: move the vision's groundwork and open questions to research and blueprint artifacts
- r8 nitpick.4: add a `2.criteria.blackbox.md` stone to the route

- A: do each in this pr
- B: dispute each, with the evidence, and leave it to the lever or the route that owns it

## .taken
B.
- postgres: the 29 red fail with `database "superimportantdb"` absent, with the fixture set aside too, so the cause is the environment. the lever is a docker postgres (`npm run provision:integration-test-db`), a human or ci step; no code change makes it green
- find-by and upsert snapshots: the query side of the claim is clamped by `defineDaoFindByMethodCodeForDomainObject.test.ts:93-94,102-103`. the nullable updatable upsert arm is #55 territory, a separate defect list with its own route
- vision layers: this route's wish orders the vision to lead with the solution and carry its evidence; the vision passed two reviewers and a human approval before execution began
- blackbox criteria: this route's stones are vision, execution, verification (the sprout cut them); a criteria stone is the sprout's call, not the driver's

## .amended in round i005
the postgres dispute is withdrawn. `npm run start:testdb` stood the database up in this sandbox, the full integration suite passes (73), and `generate` is clamped by acceptance case `[t6]`. the other three disputes stand.

## .rework
clean — each is additive and later; none is built on.

## .confidence
80%. the residual: a reviewer may read the red generate suite as the verification stone's gate, and the human may want the database stood up before the pr.

## .where
`5.1.execution.from_vision.yield.md` · round i001 given files r8, r9

## .verdict
awaited.
