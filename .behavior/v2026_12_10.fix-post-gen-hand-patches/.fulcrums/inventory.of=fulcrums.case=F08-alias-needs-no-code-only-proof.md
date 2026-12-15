# F08 — patch 4 needs proof, not code

## .the fork
the issue asks for a configurable upsert input key. `static alias = 'task'` already sets it (`defineDaoUpsertMethodCodeForDomainObject.ts:35`, since `faffacc`, 2024-06); svc-jobs ships it on four `AsyncTask*` dobjs. gaps: no test here proves it; the readme does not name it; `domain-objects` also types `alias` as `{ singular, plural }`, which `domain-objects-metadata` reads only as a string literal, so the object form falls back to the camelCase name with no error.

## .taken
add a fixture with `static alias = 'task'` and a test that asserts `upsert({ task })` and a nested reference that upserts it by `{ task: ... }`; add a readme section. catch the object-form gap as a reseed dream for `domain-objects-metadata`.

## .rework
clean.

## .confidence — 90%
the residual: whether the reporter's interface needs a key other than the dobj's colloquial alias. if so, a generator option is a later, additive change.

## .where
`1.vision.yield.md` → patch 4.
