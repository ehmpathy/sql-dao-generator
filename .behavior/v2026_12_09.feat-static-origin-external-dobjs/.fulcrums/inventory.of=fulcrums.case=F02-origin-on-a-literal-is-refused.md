# F02 — `origin` on a domain literal is refused

## .the fork
the issue speaks only of entities. a literal that declares `origin` could be:
- (a) refused with a ConstraintError that names the fix
- (b) skipped like an entity
- (c) ignored, then generated as if local

## .taken
(a).

## .why
a literal has no identity, so no service owns it; each service that nests it persists its own copy. (b) breaks every local dobj that nests it, since the table it nests into vanishes. (c) silently ignores an explicit declaration (`rule.forbid.surprises`).

## .rework
clean: one guard where the dobj set is split into local and external.

## .confidence — 75%
a shared-literal case may exist where the wisher wants (c). no consumer of that shape is known.

## .where
`1.vision.experience.case=4.origin-on-a-literal-is-refused.md`

## .verdict
— (awaits review)
