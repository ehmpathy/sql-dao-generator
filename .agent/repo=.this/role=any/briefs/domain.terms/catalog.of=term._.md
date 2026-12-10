# catalog.of=term — every domain term of this repo, one line each

path formula: `briefs/domain.terms/term=<word>._.choice._.md` (the cluster) · `term=<word>._.choice.reason.md` (etymology, disputes, evidence). e.g. `term=jsoned._.choice._.md`.

🟡 **a term you meet at the keyboard is a cue: read its cluster before you name a contract with it, or with one of its forbidden synonyms.**

the synonym column quotes each cluster's `term.synonyms.forbidden` list; those words are named here only to forbid them.

## .the pipeline verbs

| term | kind | sense | forbidden synonyms |
|---|---|---|---|
| `define` | verb | compute one artifact's content (a code string, a sql statement, a `CodeFile`); no disk i/o | emit, produce, render, build, compose, write |
| `generate` | verb · adj | run the whole codegen pass and write it to disk; "the generated dao" is the reader's word | emit, output, produce, write, scaffold, codegen (as a verb) |
| `supply` | verb | generate an artifact a consumer opts into; inert at import (`setDbTypeParsers`). contrast: apply | provide, expose, install, inject, register |
| `cast` | verb · noun | restate a value in another shape at a boundary, same sense. prose says `cast`; an operation name takes `as*` | normalize, coerce, convert, transform, parse, map |

## .the database side of the cast

| term | kind | sense | forbidden synonyms |
|---|---|---|---|
| `databaseObject` | noun | the bag a value arrives in from the db, before any cast; a union of three profiles (raw, nested solo, nested array). short form `dbObject` | dbRow, row, record, dbo, raw, payload |
| `dbValue` | noun | one scalar inside a databaseObject, whose type you may not assume; the unit an `as*` cast takes | raw, rawValue, field, cell, column, datum |
| `strict` | adj, of a databaseObject shape | each value has its true sql type (selected directly); `...Strict` re-exports upstream's output type; every dobj has one | raw, direct, native, typed, exact, true |
| `jsoned` | adj, of a databaseObject shape | each value has its json form (selected inside `json_build_object`); only a domain literal has one | json, nested, serialized, stringified, encoded, wrapped |

## .the relation between domain objects

| term | kind | sense | forbidden synonyms |
|---|---|---|---|
| `nest` | verb · noun | carry a domain literal's whole shape inside its parent's record, as json; only a literal may be nested | embed, inline, denormalize, flatten, expand |
| `reference` | verb · noun | carry a pointer (a `uuid`) and leave the data where it lives; an entity is referenced, never nested, since it is mutable | link, pointer, relate, associate, foreign-key, fk |

## .who owns a domain object

| term | kind | sense | forbidden synonyms |
|---|---|---|---|
| `external` (`term=domainObject.external`) | adj, of a domain object | owned by another team (`static origin`); gets no table and no dao, and a pointer at it is a plain `_uuid` column with no fk | foreign, remote, imported, third-party, borrowed |

## .the module the daos import from

| term | kind | sense | forbidden synonyms |
|---|---|---|---|
| `dao.barrel` | noun | the one module a consumer's repo exports its domain objects from (`<path>.ts` or `<path>/index.ts`); the generator picks and checks it, and never writes it. file: `term=dao.barrel._.choice._.md`; boundary `dao` | index, entrypoint, export hub, domain folder |

## .census

11 terms. scope and shape of a cluster: `domain.terms/.readme.md`. the rules over this dir: `rule.require.domain-term-itemization`, `rule.forbid.domain-term-synonyms`, `template.domain-term`.
