# F01 — a by-unique ref to an external target: guarded at upsert, refused with its fix

## .the fork
the metadata reads every ref form as one REFERENCE, so generate cannot refuse a by-unique ref up front. the generated upsert must either:
- (a) read `ref.uuid` directly; a `Ref<X>` declaration fails `tsc` on that line
- (b) branch `isRefByPrimary(ref) ? ref.uuid : ConstraintError.throw(<fix>)`; tsc passes, and a by-unique value fails at the upsert call, before any sql runs

## .taken
(b).

## .why
- the pinned `domain-objects-metadata@0.8.1`, and every release before it, extracts only `Ref<typeof X>`. `RefByPrimary<typeof X>` hydrates as a reference to a type named `RefByPrimary`, and introspect throws (`extractPropertyDefinitionFromAstNode.js:114-138`, `getHydratedDomainObjectMetadatasFromFiles.js:63`)
- so `Ref<X>` is the one declaration a consumer can write today. under (a) every external ref fails `tsc`, and the feature is unusable until another repo ships
- (b) works for both forms: a `Ref<X>` value is checked at runtime, and once the metadata learns `RefByPrimary`, that declaration narrows the false branch to `never`
- the failure is still loud and names the fix, and it fires before any sql runs

## .rework
clean: one expression in `defineQueryFunctionInputExpressionForDomainObjectProperty`, no ripple to callers. (a) becomes right once the metadata parts the ref kinds, and then generate time is the better place to refuse.

## .confidence — 80%
(b) moves the check from compile time to call time, a later moment. that cost is forced by the metadata gap, not chosen.

## .where
`1.vision.experience.case=5.by-unique-ref-to-external-is-refused-at-upsert.md` · `case=2`'s upsert render

## .verdict
— (awaits review). first best-guessed as (a); flipped to (b) in the assumptions self-review, once the metadata was found to throw on `RefByPrimary`.
