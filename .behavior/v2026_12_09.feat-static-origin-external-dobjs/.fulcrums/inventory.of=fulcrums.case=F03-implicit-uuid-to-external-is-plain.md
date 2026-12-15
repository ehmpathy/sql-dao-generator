# F03 — an implicit uuid ref to an external target becomes a plain uuid column

## .the fork
the issue names only `RefByPrimary`. an implicit ref (`homeServiceUuid: string`) name-matched to an external dobj could:
- (a) become a plain `home_service_uuid uuid` column, no FK, no reference
- (b) keep today's IMPLICIT_BY_UUID foreign key, which points at a table that is never generated

## .taken
(a).

## .why
(b) is a guaranteed crash: every definer looks up the referenced relationship and throws. the outcome in the wish says a ref to an external dobj persists as `_uuid`, and an implicit uuid is a ref.

## .rework
clean: the reference definer returns null for an external match, and the extant `_uuid` → `prop.UUID()` path does the rest.

## .confidence — 85%
an extension of the issue's literal scope, made because the alternative cannot run.

## .where
`1.vision.experience.case=3.implicit-uuid-to-external-is-a-plain-column.md`

## .verdict
— (awaits review)
