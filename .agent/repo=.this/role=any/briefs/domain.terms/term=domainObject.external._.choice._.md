# domain.term: external

term.chosen   = external
term.kind     = adj
term.boundary = domainObject   # qualifies a domain object, by who owns it
term.synonyms.forbidden:
- foreign
- remote
- imported
- third-party
- borrowed

## .what
a domain object **another service owns**, marked `static origin = '<org>/<service>'`. this service
declares its shape to type a pointer at it, and no more: it gets **no table and no dao**.

a pointer at an external entity is a plain `uuid` column with **no foreign key**: a declared ref
`serviceRef` persists as `service_uuid`, and an implicit `serviceUuid` keeps its name.

## .the pair

| | local | external |
| --- | --- | --- |
| marked by | no `static origin` | `static origin = '<org>/<service>'` |
| owns a table and a dao | yes | no |
| a pointer at it | a foreign key, `x_id` | a plain uuid column, `x_uuid` |
| `reference` on the sql schema field | set | null |
| `external` on the sql schema field | null | `{ domainObjectName, origin }` |

## .the constraints
- a domain **literal** can not be external: it is a value with no identity, so each service that
  nests it persists its own copy
- a declared ref to an external entity needs the target keyed `static primary = ['uuid']`, since the
  uuid is all that persists
- an external target must sit in the generation set, so its `origin` can be read

## .refs
- `src/domain.objects/SqlSchemaPropertyMetadata.ts`: the `external` field
- `defineSqlSchemaRelationshipsForDomainObjects.ts`: skips an external object
- `defineSqlSchemaPropertyForDomainObjectProperty.ts`: sets `external`, nulls `reference`

## .reason
- `term=domainObject.external._.choice.reason.md`: etymology and the rejected synonyms
