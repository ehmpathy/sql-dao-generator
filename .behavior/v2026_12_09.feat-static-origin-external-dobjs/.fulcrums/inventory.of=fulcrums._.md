# inventory.of=fulcrums — v2026_12_09.feat-static-origin-external-dobjs

| case | title | rework | status | confidence |
|---|---|---|---|---|
| F01 | a by-unique ref to an external target: guarded at upsert, refused with its fix | clean | best-guessed | 80% |
| F02 | `origin` on a domain literal is refused | clean | best-guessed | 75% |
| F03 | an implicit uuid ref to an external target becomes a plain uuid column | clean | best-guessed | 85% |
| F04 | any non-null `origin` marks a dobj external; no compare to this repo's own name | clean | best-guessed | 85% |
| F05 | a ref to a dobj outside the generation set is refused with a ConstraintError | clean | best-guessed | 85% |
| F06 | prior-run output for a now-external dobj: no special case in this behavior | clean | best-guessed | 70% |
| F07 | a ref to an external target needs that target keyed by uuid | clean | best-guessed | 85% |
| F08 | the out-of-set refusal names "your codegen config", not the file path | clean | best-guessed | 80% |
| F09 | two bare `Error` throws on untouched lines stay out of this change | clean | best-guessed | 78% |
| F10 | the database round trip is proven at stone 5.3, not at 5.1 | clean | best-guessed | 75% |
| F11 | the structural refactor of the external shape is a follow-up | clean | best-guessed | 70% |
| F12 | unrelated diff files predate this work | clean | best-guessed | 90% |
| F13 | an implicit uuid array to an external target is a plain array column | clean | best-guessed | 70% |

entries: `inventory.of=fulcrums.case=F$n-$slug.md`.
