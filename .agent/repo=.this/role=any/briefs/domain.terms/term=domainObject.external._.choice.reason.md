# domain.term.choice.reason: external

## .etymology

**external** is the opposite of the **internal** objects a team generates a table for: outside this
team's ownership. the word names the one fact the generator acts on, who owns the object, and
says naught of where it runs or how it arrives.

the wish's own term is `static origin`: the declaration names the owner. `origin` is the marker's
key in `domain-objects`, so it stays the key. `external` is the adjective for an object that carries
it, since an adjective reads at the use site: `external`, `internal`.

| rejected | why it names the wrong concept |
| --- | --- |
| `foreign` | collides with `foreign key`, the exact feature an external pointer lacks |
| `remote` | names a place on a network; ownership, not location, drives the output |
| `imported` | names how the declaration arrived (an import statement), and an internal object may be imported too |
| `third-party` | implies a vendor; the owner is a peer team |
| `local` | pairs with `external` unevenly: it names a place, where `external` names an owner; `internal` closes the pair |
| `borrowed` | implies a return; none is owed |

## .disputes

### dispute: local — raised 2026-12-15 — status: RESOLVED (internal wins)
- raised.by  = reviewer of the pr
- claim      = the opposite of external is internal; `local` makes an asymmetric pair
- counter    = `local` was the first word for it
- resolution = `internal` and `external` are the pair, across code, tests, and docs

### dispute: declared — raised 2026-12-15 — status: RESOLVED (explicit wins)
- raised.by  = reviewer of the pr
- claim      = the pair for how a ref names its target is explicit and implicit; `declared` and `implicit` are asymmetric
- counter    = a `Ref<typeof X>` is declared in the type
- resolution = `EXPLICIT` and `IMPLICIT` are the `SqlSchemaExternalMethod` values

## .evidence
- the issue (ehmpathy/sql-dao-generator#56) is the case: an object another team owns gets a dao
  and a table here, and a ref to it becomes an fk to a table that never exists
- every output path reads one fact, the owner, so one word names it
- the vision's case demos (`.behavior/v2026_12_09.feat-static-origin-external-dobjs/1.vision.experience.case=*`)

## .invariants
- external applies to an entity only; a literal that declares `origin` is refused
- `reference` is null and `external` is set on a pointer at it; never both
