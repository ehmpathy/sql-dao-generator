# F05 — a ref to a dobj outside the generation set is refused with a ConstraintError

## .the fork
a local dobj references a dobj the config does not load (outside the search paths, or cut by `include` / `exclude`). the generator cannot read its origin.
- (a) refuse at relationship time with a ConstraintError that names the attribute, the absent dobj, and the fix
- (b) assume external, since it is not here, and emit `_uuid`

## .taken
(a).

## .why
(b) guesses ownership from absence, the fragile denylist inference the issue sets out to remove. today this path already fails generate (`is there a cyclical import?` from the provision order; `could not find referenced sql schema relationship` from the dao definers), so (a) refuses no input that works today. it only moves the throw earlier and names the fix.

## .rework
clean: one check in `defineSqlSchemaReferenceForDomainObjectProperty`.

## .confidence — 85%
a consumer may rely on today's crash path plus hand-patches. those runs failed before this change as well.

## .where
`1.vision.experience.case=6.external-ref-out-of-set-is-refused.md`

## .verdict
— (awaits review)
