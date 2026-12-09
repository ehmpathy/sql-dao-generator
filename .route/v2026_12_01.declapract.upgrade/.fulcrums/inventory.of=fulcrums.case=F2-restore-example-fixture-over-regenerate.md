# F2 — restore example fixture to HEAD, not regenerate

## the fork

- restore `src/domain.operations/.test.assets/exampleProject/**` to HEAD with git
- regenerate it via `test:integration:provision-generated-files-to-import`
- keep the alias rewrite and repair forward (re-add `domain/index.ts`, rebuild the barrel)

## taken

restore to HEAD. the fixture stands in for a consumer project; the alias form is wrong there by construction, since a consumer has no `@/src/domain.operations/...` path. regeneration rewrites only the generated daos, so it would leave the self-referential barrel and the absent `domain/index.ts` broken. a forward repair keeps a shape the generator never emits.

## rework

clean: a git restore of one directory. if a regenerate shows drift from HEAD, that drift is a real generator change for stone 3.1 to examine.

## confidence: 90%

the one doubt, a non-import edit in `domain.objects/Price.ts`, is answered: its diff is a single import rewrite. the 10% gap: no full scan of every fixture file for a non-import hunk; stone 3.1 runs `git diff HEAD -U0 -- <fixture>` and confirms every hunk is an import line before the restore.

## where

`src/domain.operations/.test.assets/exampleProject/**`; stone 3.1 (test repair).

## verdict

ruled by the driver, 2026-12-06: **upheld**. the 10% gap closed in 3.1: every one of the 539 fixture diff lines was import-shaped before the restore. since then, unit 287/287 and integration 65/65 passed locally, and every ci shard passed at `34bb52f`, all against the restored fixture. open to the director's review.
