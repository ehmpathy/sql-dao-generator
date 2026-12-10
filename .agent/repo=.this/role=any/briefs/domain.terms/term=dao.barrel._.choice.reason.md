# domain.term.choice.reason: barrel

## .etymology
a barrel gathers many members behind one mouth. a typescript barrel gathers the exports of a dir behind one import path, so a caller names one module and gets every member. the community word is `barrel`, in the typescript handbook's module guidance and in the wish this term was born from (ehmpathy/sql-dao-generator#54: "domain barrel import path").

| rejected | why it carries the wrong sense |
| --- | --- |
| `index` | a file name, not a role: `src/domain.ts` is a barrel and no `index` |
| `entrypoint` | a package's one public module; a barrel inside a repo is not a public entry |
| `export hub` | invented; names no extant practice |
| `domain folder` | the dev's lay word. a barrel is a module, not a dir, and `src/domain.ts` is one file |

## .disputes

### dispute: does the org's own ban on barrels forbid this word? — raised 2026-12-10 — status: RESOLVED (no; a different bound)
- raised.by  = the driver, at the conventions self review
- claim      = the mechanic role's `rule.forbid.barrel-exports` bans barrels, so a generator term for them looks like an endorsement
- counter    = that rule governs the code a repo writes in its own `src/` for its own modules. this term names a module a *consumer* already has, which the generator reads and never writes. the generator must name it to import from it
- resolution = the term stays; its boundary is `dao`, and it carries no claim that a barrel is good practice

## .evidence
- the wish: a repo "whose domain objects live behind a different import path"
- the declapract best practice for rds persistence lays out `src/domain.objects/index.ts` and no `src/domain.ts`; the org's local clones, read in the vision's groundwork, keep that layout in 7 repos, and `src/domain/index.ts` in 2 others
- the old fill site hardcoded `src/domain`, so the word the code lacked was the concept it chose without a name

## .invariants
- a barrel is a **file or a dir with an index**, found by `<path>.ts` or `<path>/index.ts`
- a barrel is **the consumer's**: the generator picks it and checks it, and never writes it
- the barrel the daos import from **exports every domain object** the daos import: the export check refuses one that does not
