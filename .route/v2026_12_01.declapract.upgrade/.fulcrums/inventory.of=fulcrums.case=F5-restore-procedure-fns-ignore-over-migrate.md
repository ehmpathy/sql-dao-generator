# F5 — restore the `procedure-fns` depcheck ignore, rather than migrate the generated daos off it

## .the fork

the practice `depcheck-denylisted-ignores` strips the `procedure-fns` ignore because the package is deprecated. this generator's template emits `import { withExpectOutput } from 'procedure-fns'` into every consumer dao.

- A: restore the ignore (lint green, consumer output unchanged)
- B: migrate the template to `withExpectOutput`'s successor, drop `procedure-fns`

## .taken, and why

A. B changes the code this generator ships to consumers, so it needs a successor choice, a regenerated fixture, new snapshots, and a minor release. an infra-upgrade route promises no domain change.

## .rework, and why it is clean

the restore is one line in `.depcheckrc.yml`; its removal later is one line. B is caught whole: `.dream/v2026_12_01.fix.generated-daos-import-deprecated-procedure-fns.md`.

## .confidence, and why not higher

85%. the practice intends to force exactly this migration, and every future `declapract apply` re-strips the ignore, so A is a debt that resurfaces on each upgrade.

## .where

- `.depcheckrc.yml`
- `src/domain.operations/define/databaseAccessObjects/defineDaoCodeFilesForDomainObject.ts:63`
- `3.2.reflect.test.defects.yield.md` (D4c)

## .verdict

ruled by the driver, 2026-12-06: **upheld — restore the ignore**. a migration changes the code this generator ships to every consumer and owes a minor release; an infra route promises no consumer change. the debt is named: each `declapract apply` re-strips the ignore until the migration lands, and that migration rides `.dream/v2026_12_01.fix.generated-daos-import-deprecated-procedure-fns.md`. open to the director's review.
