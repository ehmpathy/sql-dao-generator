# F13 — an implicit uuid array to an external target is a plain array column

## .the fork
an implicit `instructorUuids: string[]` whose name points at an external entity gets `external` (IMPLICIT) and `reference: null`. the l3 arch reviewer asks for a refusal or a pinned case, since the vision has no array case.

options:
- (a) leave it as the plain uuid array column the generator already makes for a `_uuids` field with no local target; itemize it
- (b) refuse it
- (c) add a unit case that pins the shape

## .taken
(a), with (c) owed at stone 5.3.

## .why
the array has no table to reference, so the output is the same as for a `_uuids` field with no local target, which the generator already supports: `prop.ARRAY_OF(prop.UUID())`, cast as `string[]`. a refusal would break a shape that works today for a consumer whose target is local.

## .rework
clean: add a refusal or a case; no output change for any other shape.

## .confidence — 70%
read from the code, not run. the unit case at 5.3 settles it.

## .where
`defineSqlSchemaGeneratorCodeForProperty.ts` (the `isUuidReferenceArrayProperty` branch); `getOneCastExpressionForProperty.ts`

## .verdict
— (awaits review)
