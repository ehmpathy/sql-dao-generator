# F10 — an index that keeps the generated header is rewritten

## .the fork
a consumer who hand-adds a schema below the generated header, and keeps the header, leaves an `index.ts` that imports a module no dobj generates. options:
- (a) refuse it, as for an index with no header: the import is foreign, so fail loud and name the fix
- (b) rewrite it: the header says the file is rewritten each run, and says how to opt out; a stale import of a removed dobj is a foreign import too, and the two cannot be told apart on disk

## .taken
(b). a dobj removed since the last run leaves a stale import in a purely generated index. a refusal there would block every consumer who deletes a dobj until they hand-edit a generated file, which is a defect the issue itself names. the header is the contract: keep it and the file is ours; replace it with the marker and the file is yours.

## .rework
clean — one branch in `asVerdictOfDeclarationsIndex`; a refusal for a header-present foreign import is a one-line move of the header check below the foreign-import check.

## .confidence — 60%
the hand-add below a kept header is the likelier edit, and it loses the schema silently, though the header's own text says to replace it. a warn line on a rewrite that drops an import would narrow the gap, if the director wants it.

## .where
`src/domain.operations/save/asVerdictOfDeclarationsIndex.ts`
