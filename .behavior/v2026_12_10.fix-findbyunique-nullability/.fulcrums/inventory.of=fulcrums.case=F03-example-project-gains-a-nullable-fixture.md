# F03 — the example project gains a nullable literal and a parent entity

## .the fork
- a: test the round trip on an extant example object (none has a nullable unique key: `CarriageCargo.cargoExid` sits outside its key)
- b: add `ClaimSearchScopeRegion` (a literal with nullable `city` and `postal`) and `ClaimSearchScope` (an entity unique on it) to the example project

## .taken
b.

## .why
- the round trip needs a nullable unique key on a real table, and no extant object has one
- the literal is the issue's own shape; the parent entity is case=5, the generated dao that calls the literal's findByUnique with a null field
- the example project is a test asset, so the new objects ship no behavior

## .rework
clean — delete two domain objects, two generated daos, and the tests that name them.

## .confidence
90% — low because the example project's checked-in generated files grow by two daos, and a reviewer may prefer a smaller fixture.

## .where
`src/domain.operations/.test.assets/exampleProject/src/domain.objects/ClaimSearchScope{,Region}.ts`

## .verdict
open — for the wisher at the end.
