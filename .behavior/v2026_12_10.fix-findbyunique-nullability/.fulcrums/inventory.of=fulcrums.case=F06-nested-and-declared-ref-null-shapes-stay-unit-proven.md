# F06 — the nested and declared-ref null shapes stay unit-proven in this fix

## .the fork
- a: keep the db round trip on the plain solo shape; the nested literal and declared-ref shapes are proven by unit strings, and the bound is stated
- b: add a nullable nested key and a nullable declared-ref key to the example project, regenerate, and round trip both

## .taken
a.

## .why
- every shape emits the same clause form: the equality comes first, and the null test casts its own token to text, so the cast, not the column type, gives postgres the parameter type
- the plain shape's round trip found the one real defect (an untyped parameter); the fixed form is shape-blind
- b adds fixtures with no consumer, then re-snapshots every count and file list again
- the wish names the null-key behavior; a shape with no fixture on `main` has no consumer evidence of need

## .rework
clean — b later is two fixture objects, a regenerate, and two tests.

## .confidence
75% — low because the first defect passed every unit test, so a second db-only defect in another shape is possible.

## .where
`generate.integration.test.ts` (round trips); `defineDaoFindByMethodCodeForDomainObject.test.ts` (unit strings per shape).

## .verdict
open — for the wisher at the end.
