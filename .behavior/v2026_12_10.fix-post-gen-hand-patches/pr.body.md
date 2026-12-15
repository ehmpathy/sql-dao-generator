# fix(generate): generated daos and declarations need no hand patch (#55)

## what ships

- **`IsoTimeStamp` metadata generates.** a dobj that declares `createdAt` or `updatedAt` as `IsoTimeStamp` no longer throws at generate; the dao reads the instant through `asFromDatabase.isoTimeStamp`, in the cast and in the upsert.
- **each dao imports a dobj from the file where it is written,** not from the `src/domain` barrel. a dobj found in two files, or in none, refuses with the fix before any file is written.
- **`index.generated.ts` always carries the full schema list; `index.ts` is yours to curate.** a hand-written schema composes beside it: put `// @sql-dao-generator curated` on the first line of `index.ts` and the run keeps it byte-identical. an unmarked, hand-edited `index.ts` is refused, with the foreign import named and the marker printed. a generated index with a stale import of a removed dobj is rewritten.
- **a letter-case variant of a declaration file converges** to the canonical name, and the run prints `[RENAMED]`.
- **the readme** names the curated-index way, the `.ts` limit, and the alias form.

## proof

types, format, lint pass; unit 212, integration 83, acceptance 64, zero skips. the acceptance journeys run the real `bin/run` over a clone of the example project: a second run leaves every generated file byte-identical, a curated index is kept, a refusal writes no file, an outside-barrel dobj imports from its own file, a prior-release dao tree regenerates with only import specifiers changed.

## release note

- a hand-edited `index.ts` with no marker was silently rewritten before; it is now refused. add the marker as its first line to keep it.
- the first regeneration after the bump moves each dao import from the barrel to the file of its source: a one-time, reviewable diff of import lines only.

## pushback footnote

- **the `.ts` specifier stays.** generated declarations still import with a `.ts` extension. the loader fix, and its release, live in `sql-schema-generator` and are the wisher's call. the floor check and the typecheck leg of case 5 wait on that path; the readme names the limit and the workaround.
- **#55 is not closed on this change alone.** its find half (the null-safe `findByUnique` key and match) is owned by milestone M1.1.6B.
- **three of the five patches had no defect on main:** the nullable upsert as-cast, the `Entity['prop']` reference, and the alias key. each is pinned by a green-only clamp (F01, F08), not a red-then-green test; the object-form alias is reseeded upstream as a dream.
- **an absent-dobj refusal has no cli path,** since the search that finds a dobj also finds its file; it is tested at unit and integration level (fulcrum F12).
