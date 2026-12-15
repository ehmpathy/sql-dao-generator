# inventory.of=fulcrums

forks best-guessed in the drive. one entry per line: `inventory.of=fulcrums.case=F$n-$slug.md`.

| case | title | rework | status | confidence |
|---|---|---|---|---|
| F01-unreproduced-patches-get-clamps-not-red-green | patches 1 (upsert half) and 3 do not reproduce; pin them with clamps | clean | best-guessed | 85% |
| F02-null-safe-find-predicate-form | nullable unique key matched via the upsert's own indexable form | clean | retired — out of scope, owned by M1.1.6B (director) | — |
| F03-patch-2-root-cause-is-iso-time-stamp | patch 2 = `IsoTimeStamp` metadata throws; scope to reserved time columns | clean | best-guessed | 70% |
| F04-ts-extension-fixed-at-source-first | probe `.js` specifiers first, as a gate; else drop `.ts` only after sql-schema-generator loads extensionless esm | clean | ruled — probe-first order set by the director | 70% |
| F05-letter-case-converge-not-rename | keep camelCase names; converge a case-variant file on write | clean | best-guessed | 75% |
| F06-curated-index-opts-out-by-marker | curated declarations index opts out by marker; full list in `index.generated.ts` | clean | best-guessed | 65% |
| F07-dobj-import-from-own-source-file | each dao imports its dobjs from their source files, not the `src/domain` barrel | clean | best-guessed | 80% |
| F08-alias-needs-no-code-only-proof | patch 4 needs a test + readme, no code; object-form alias reseeded upstream | clean | best-guessed | 90% |
| F10-generated-header-means-rewrite | an index that keeps the generated header is rewritten, even over a foreign import; a stale import of a removed dobj reads the same | clean | best-guessed | 60% |
| F11-one-to-one-transform-stays-inline | two one-to-one transforms in `readConfig` stay inline, not extracted | clean | best-guessed | 70% |
| F12-acceptance-for-two-refusals-is-a-dream | end-to-end cases for the ambiguous-name and absent-dobj refusals are caught as a dream, not added now | clean | best-guessed | 65% |
| F13-plan-apply-split-is-a-dream | the plan/apply split of `generate` and the index verdict after case convergence are caught as a dream | dirty | best-guessed | 55% |
| F14-hash-stamp-in-header-is-a-dream | a hash stamp in the generated header is caught as a dream; a formatter would trip it | clean | best-guessed | 60% |
| F15-one-declaration-parser-is-a-dream | one declaration parser and structured imports from definers are caught as a dream | dirty | best-guessed | 60% |
| F16-refusal-capture-and-stdout-snapshots-stay-as-written | the pre-extant `[t5]` capture and the per-journey full-stdout snapshots stay as written | clean | best-guessed | 70% |
| F09-stale-schema-generator-fails-loud | a stale sql-schema-generator fails loud before any write; plus a peer floor — only on F04's upstream path | clean | best-guessed | 80% |
