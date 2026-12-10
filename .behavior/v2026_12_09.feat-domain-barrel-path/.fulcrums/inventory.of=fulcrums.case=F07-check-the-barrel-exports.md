# F07 · check that the chosen barrel exports every domain object the daos import

- **fork**: (a) introspect the chosen barrel and refuse when it lacks a name the daos import · (b) check existence only, and let a wrong file fail at tsc · (c) parse the barrel's text for `export` lines
- **taken**: (a). existence alone lets a key that hits an extant non-barrel file, or a stale detected `src/domain`, ship broken imports, the very defect this work removes. `domain-objects-metadata` `introspect` is the tool the generator already runs over `for.objects.search`, and that search routinely includes `index.ts` (`exampleProject` `codegen.sql.dao.yml`; `getAllPathsMatchingGlobs.test.ts:14`). (c) breaks on `export *` chains, which is how `src/domain.ts` re-exports `src/domain.objects`
- **the required set**: the names in `config.for.objects`, after include and exclude. each of them gets a dao that imports it, and that set is known at config read, so the check runs before any file is written. a nested literal outside the search would slip the check and fail tsc, exactly as today; no regression
- **no fallthrough**: when the detected `src/domain` lacks a name, the run refuses; it does not try `src/domain.objects`. one rule, predictable, and the refusal names the key that settles it
- **cost**: one extra `introspect` of one file per run
- **risk**: a barrel shape `introspect` cannot follow would refuse a repo that compiles. the clamp suite must run the check over `exampleProject/src/domain/index.ts`, a two-hop `export *`, and pass
- **rework**: clean. downgrade the refusal to a warn line, or drop the check
- **confidence**: 75%. the cost and the `introspect` coverage of exotic export forms are not measured yet
- **where**: the barrel lookup, after the path is found, before any file is written
