# F02 — a nullable array in a unique key keeps its non-null input type

## .the fork
- a: widen an array unique key to `T[] | null` too, for symmetry
- b: leave array keys as they are; widen only solo keys

## .taken
b.

## .why
- an array reference is looked up via `COALESCE(array_agg(…), array[]::bigint[])` over `unnest(:x::uuid[])`
- so a null input reads as an empty array, never as a null column — a widened type would match the wrong records
- no known consumer declares a nullable array in a unique key; an array in a key is itself rare

## .rework
clean — a later widen adds one branch; no caller depends on its absence.

## .confidence
85% — low because "no consumer needs it" is an unfetched premise across the org.

## .where
`getTypescriptTypeForDomainObjectProperty`, the ARRAY branch.

## .verdict
ruled 2026-12-10 by the director: the taken choice is right.
