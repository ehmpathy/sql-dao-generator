# F09 — the generated output form and the acceptance layer stay as they are

## .the fork
- a: keep the clause on one line, keep the import order the generator emits, and keep the generated dao content snapped at the unit and integration layers
- b: wrap the clause across lines in the generator, reorder imports, and snap the generated dao content again in the acceptance test

## .taken
a.

## .why
- the one-line clause and the import order are the generator's extant form for every dao; a change rewrites every dao snapshot, beyond "accept null for a nullable key"
- the acceptance test proves the cli journey; the generated content is the contract of the integration layer, where each dao snapshot lives, and a stale asset fails the integration run that regenerates it

## .rework
clean — a generator change then a resnap, or one extra `then` in the acceptance test.

## .confidence
75%.

## .where
`defineDaoFindByMethodCodeForDomainObject.ts`, `generate.acceptance.test.ts`.

## .verdict
open — for the wisher at the end.
