# domain.term.choice.reason: external

## .etymology

**external** is the opposite of the **local** objects a service generates a table for: outside this
service's ownership. the word names the one fact the generator acts on, who owns the object, and
says naught of where it runs or how it arrives.

the wish's own term is `static origin`: the declaration names the owner. `origin` is the marker's
key in `domain-objects`, so it stays the key. `external` is the adjective for an object that carries
it, since an adjective reads at the use site: `external`, `local`.

| rejected | why it names the wrong concept |
| --- | --- |
| `foreign` | collides with `foreign key`, the exact feature an external pointer lacks |
| `remote` | names a place on a network; ownership, not location, drives the output |
| `imported` | names how the declaration arrived (an import statement), and a local object may be imported too |
| `third-party` | implies a vendor; the owner is a peer service in the same org |
| `borrowed` | implies a return; none is owed |

## .disputes

none yet.

## .evidence
- the issue (ehmpathy/sql-dao-generator#56) is the case: an object another service owns gets a dao
  and a table here, and a ref to it becomes an fk to a table that never exists
- every output path reads one fact, the owner, so one word names it
- the vision's case demos (`.behavior/v2026_12_09.feat-static-origin-external-dobjs/1.vision.experience.case=*`)

## .invariants
- external applies to an entity only; a literal that declares `origin` is refused
- `reference` is null and `external` is set on a pointer at it; never both
