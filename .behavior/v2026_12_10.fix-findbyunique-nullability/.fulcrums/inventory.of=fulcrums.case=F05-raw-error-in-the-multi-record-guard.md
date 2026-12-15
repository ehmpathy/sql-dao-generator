# F05 — the multi-record guard stays a raw error in this fix

## .the fork
- a: leave the generated `throw new Error('expected only one db object for this query')` as it is, and catch a dream
- b: emit a `MalfunctionError` with the query name, the key, and the count, in every generated dao, in this fix
- c: emit the better error only for the keys this fix makes nullable

## .taken
a.

## .why
- the guard is in every generated dao since before this work; a peer reviewer flagged it because this work adds two more daos that carry it
- b changes the output of every dao and every snapshot, and the class a consumer may catch on: a contract change beyond "accept null for a nullable key", and not clean in this diff
- c gives two error shapes for one guard, which is worse than one raw error
- the wish says each nullable unique key, and only those; a wider change is the dream's

## .rework
clean — a is the status quo; b later is one template line and a regenerate.

## .confidence
80% — low because the wisher may want the better error to ride with the fix, since a null key makes the opaque message likelier.

## .where
`defineDaoFindByMethodCodeForDomainObject.ts`, the template of the multi-record guard. dream: `v2026_12_15.fix.multi-record-guard-throws-a-raw-error.md`.

## .verdict
open — for the wisher at the end.
