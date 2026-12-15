# fix(generate): generated daos and declarations need no hand patch (#55)

stacked on #72: base is `beav/feat-domain-barrel-path`. it supersedes #73, which carried a per-file dao import that #72's barrel approach replaces. merge after #72.

## what ships

- **`IsoTimeStamp` metadata generates.** a dobj that declares `createdAt` or `updatedAt` as `IsoTimeStamp` no longer throws at generate; the dao reads the instant through `asFromDatabase.isoTimeStamp`, in the cast and in the upsert.
- **`index.generated.ts` always carries the full schema list; `index.ts` is yours to curate.** a hand-written schema composes beside it: put `// @sql-dao-generator curated` on the first line of `index.ts` and the run keeps it byte-identical. an unmarked, hand-edited `index.ts` is refused, with the foreign import named and the marker printed. a generated index with a stale import of a removed dobj is rewritten.
- **a letter-case variant of a declaration file converges** to the canonical name, and the run prints `[RENAMED]`.
- **the readme** names the curated-index way, the `.ts` limit, and the alias form.

dao imports stay #72's: each dao imports its dobjs from the detected or configured barrel. this change adds none.

## proof

types, format, lint pass; unit 203, integration 175, acceptance 75, zero skips. the acceptance journeys run the real `bin/run` over a clone of the example project: a second run leaves every generated file byte-identical, a curated index is kept, an unmarked hand-edited index is refused with no file written, a letter-case variant is renamed, an `IsoTimeStamp` dobj generates.

## release note

- a hand-edited `index.ts` with no marker was silently rewritten before; it is now refused. add the marker as its first line to keep it.

## pushback footnote

- **the `.ts` specifier stays.** generated declarations still import with a `.ts` extension. the loader fix, and its release, live in `sql-schema-generator` and are the wisher's call. the floor check and the typecheck leg of case 5 wait on that path; the readme names the limit and the workaround.
- **#55 is not closed on this change alone.** its find half (the null-safe `findByUnique` key and match) is owned by milestone M1.1.6B.
- **three of the five patches had no defect on main:** the nullable upsert as-cast, the `Entity['prop']` reference, and the alias key. each is pinned by a green-only clamp (F01, F08), not a red-then-green test; the object-form alias is reseeded upstream as a dream.
- **the per-file dao import is dropped,** by the shepherd's decision for #72's barrel; its two refusals (a dobj in two files, a dobj in none) go with it.
