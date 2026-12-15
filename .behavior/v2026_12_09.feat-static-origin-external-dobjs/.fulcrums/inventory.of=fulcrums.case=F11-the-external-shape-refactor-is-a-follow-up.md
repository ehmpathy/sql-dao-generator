# F11 — the discriminator landed; the rest of the external shape refactor is a follow-up

## .the fork
the l3 arch reviewer asks for a deeper decomposition:
- a discriminator in the metadata (`external.method: DECLARED | IMPLICIT`), so no consumer re-tests the attribute type
- one home for the local-versus-external split, and one `isExternalDomainObject` predicate
- a single pre-pass that owns the three refusals
- a runtime helper in place of the inline by-unique guard

options:
- (a) land the discriminator now, itemize the rest as a dream
- (b) land all of it in 5.1

## .taken
(a). the discriminator landed: `SqlSchemaExternalMethod`, read by the five consumers. the helper, the single split, and the single pre-pass stay in the dream.

## .why
the discriminator removed the weak spot a sixth consumer could miss, and it changed no output. the rest change the consumer contract (a runtime helper) or touch every refusal site, and are safer after the integration proof (F10).

## .rework
clean: a rename and a move inside this repo, with no output change. the runtime helper is dirty for consumers: it adds a runtime dependency.

## .confidence — 75%

## .where
`SqlSchemaExternalMetadata.ts`; the five consumers of `external`; `getAllExternalDeclaredReferenceDomainObjectNames.ts`

## .verdict
— (awaits review)
