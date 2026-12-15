# F15 — one declaration parser, and structured imports from definers, are a caught dream

## .the fork
a reviewer finds two ways to ask where a dobj is declared (a combined introspection and a per-file regex narrow), and that definers emit a placeholder import line that the save step parses back. options:
- (a) have `domain-objects-metadata` report the file that declares each dobj, and have definers return structured imports, in this round
- (b) keep the narrow regex and the placeholder, covered by the two refusals, and catch a dream

## .taken
(b). the cure for the first half lives in another package, and the second half changes the return type of every definer. dream: `.dream/v2026_12_10.refactor.one-declaration-parser-and-structured-imports.md`.

## .rework
dirty — every definer and its snapshot change with the return shape.

## .confidence — 60%
the placeholder survival refusal exists to cover the gap and is tested.

## .where
`src/domain.operations/config/getConfig/`, `src/domain.operations/save/asCodeWithDomainObjectImportsHydrated.ts`
