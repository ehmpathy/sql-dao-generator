# F09 — two bare `Error` throws on untouched lines stay out of this change

## .the fork
`mech-failhides` flags `throw new Error('todo')` (array of declared refs, in `defineQueryFunctionInputExpressionForDomainObjectProperty.ts`) and the generated `throw new Error('expected only one db object for this query')` (in `defineDaoFindByMethodCodeForDomainObject.ts`). neither line is in this diff.
- (a) leave them; catch a dream to classify both
- (b) reclass both in this change

## .taken
(a).

## .why
- the first line is an unsupported shape that the `static origin` change leaves as it was; the extant array check refuses an array of external refs before it is reached (case8)
- the second is emitted into every consumer's generated dao, so a new error class changes the output of each dao of each consumer: a release-wide change that a `static origin` change should not carry
- the reviewer says the new external paths use `ConstraintError` with context

## .rework
clean: each is a one-line class change, with its snapshot updated.

## .confidence — 78%
a reviewer may read "touched file" as "own the file's defects"; the generated-output ripple is why it is kept apart.

## .where
`defineQueryFunctionInputExpressionForDomainObjectProperty.ts`; `defineDaoFindByMethodCodeForDomainObject.ts`

## .verdict
— (awaits review)
