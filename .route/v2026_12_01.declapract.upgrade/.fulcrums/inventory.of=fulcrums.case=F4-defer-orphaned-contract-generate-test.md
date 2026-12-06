# F4 — defer the revival of the orphaned `contract/commands/generate.test.ts`

## .the fork

`jest.unit.config.ts` excludes `!**/commands/generate.test.ts`. the glob catches `src/contract/commands/generate.test.ts` too, and no config runs it. the gap is present on `origin/main`.

- A: revive it in this route: narrow the glob, update one stale `configPath` assertion
- B: leave both files as `origin/main` has them; catch the revival as a dream

## .taken, and why

B. this is an infra-upgrade route whose review asserts zero domain test changes. A edits a test assertion the upgrade never touched, which blurs that proof. the gap is not upgrade-induced.

## .rework, and why it is clean

the fix is two lines in two files (one glob, one expected string), with no callers. the dream has its full shape: `.dream/v2026_12_01.fix.contract-generate-test-never-runs.md`.

## .confidence, and why not higher

88%. a reader could fairly say scouts honor wants it now, since `jest.unit.config.ts` is already in this diff. the counterweight is the route's own guide: a test edit beyond infra is a blocker here.

## .where

- `jest.unit.config.ts` (the unit exclusion)
- `src/contract/commands/generate.test.ts:15-17`
- `review/self/for.3.1.repair.test.defects._.has-protected-test-intentions.md`

## .verdict

awaits the human.
