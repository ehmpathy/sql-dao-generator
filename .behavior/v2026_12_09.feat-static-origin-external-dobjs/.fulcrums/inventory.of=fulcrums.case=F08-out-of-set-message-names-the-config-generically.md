# F08 — the out-of-set refusal names "your codegen config", not the file path

## .the fork
the case=6 demo renders the refusal with the config file as the human passed it (`codegen.sql.dao.yml`). the definer that throws sees only domain objects, never the config path.
- (a) the message says `for.objects.exclude` in "your codegen config"; the definer stays config-blind
- (b) thread `configPath` from `generate` into the definer (a new input on every relationship definer in the chain), or catch and rewrap the error in `generate`

## .taken
(a).

## .why
(b) widens a pure definer's contract, or wraps an error to rewrite its text, to gain one file name the reader already knows (they ran `generate -c <path>`). the refusal still names the attribute, the absent dobj, and the three ways to fix it.

## .rework
clean: add the path later through one input; no caller outside `generate` depends on the text.

## .confidence — 80%
the demo named the file; a reader who wants the exact name in the text may prefer (b).

## .where
`defineSqlSchemaReferenceForDomainObjectProperty.ts`; `1.vision.experience.case=6.external-ref-out-of-set-is-refused.md`

## .verdict
— (awaits review)
