# fulcrum F01 — defect already fixed upstream in v0.13.2

## .the fork
- A: treat #52 as open work — change the cast definer, add a `instructor_ref`-named test
- B: treat #52 as fixed by #65 (`f712cb8`, published 0.13.2) — prove the extant clamp covers the issue's case, close the issue with that evidence, and point the consumer at the upgrade
- B+: B, plus one integration test that clamps the hop #65's tests skip — a real `Ref<typeof X> | null` in typescript source, introspected, to the guarded cast line

## .taken
B+.
- `getOneCastExpressionForProperty.ts` declared-solo arm guards and reads one key, from `getOneDbObjectKeyForProperty` (`instructor_ref` → `instructor_uuid`)
- clamp `defineDaoUtilCastMethodCodeForDomainObject.test.ts:458` asserts `carriageRef: dbObject.carriage_uuid === null ? null : { uuid: dbObject.carriage_uuid }` and `not.toContain('carriage_ref')`
- bite proven 2026-12-10: re-injected the pre-#65 guard key (`_uuid` → `_ref`) → 1 failed (that test); restored → 43 passed across the three key suites
- `npm view sql-dao-generator versions` lists 0.13.2 and 0.14.0
- the consumer `origin/main` pins `sql-dao-generator` 0.12.0 (`package.json:143`) — pre-fix
- why the `+`: every extant test hand-builds `nullable: true`; 0 fixtures in `src` declare `Ref<typeof X> | null`. a probe proved upstream `introspect()` yields `nullable: true` today, but a bump of `domain-objects-metadata` could drop it unseen, and the issue's harm (`{ uuid: null }`) would return by another route

## .rework
clean — the only code is one additive test; if the wisher wants A, a `instructor_ref`-named twin is additive too.

## .confidence
95%. the residual: the consumer's hand-patches may cover a second gap #52 does not name; they live on a branch not read here.

## .where
`1.vision.yield.md` · issue ehmpathy/sql-dao-generator#52

## .verdict
awaited.
