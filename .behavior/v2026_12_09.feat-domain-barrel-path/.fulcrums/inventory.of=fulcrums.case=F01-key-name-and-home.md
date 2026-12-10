# F01 · key name and home — `generates.daos.using.domainObjects`

- **fork**: where the barrel path lives, and what it is called
  - (a) `generates.daos.using.domainObjects` · (b) `for.objects.from` · (c) a top-level `domain:` key
- **taken**: (a). `generates.daos.using` already lists the paths the generated daos import (`log`, `DatabaseConnection`), and this is a third such path. `for.objects` lists where introspection reads, which is a different job: a repo can search `src/domain.objects/*.ts` and still export through `src/domain.ts`
- **name**: `domainObjects` says what the daos import from it. its siblings are named after the one symbol they export; a barrel exports many, so it is named after the kind
- **rework**: clean. a rename in the zod schema, `readConfig`, the readme, and the error text. no consumer sets it yet
- **confidence**: 80%. the letter case (`domainObjects` vs `DomainObjects`) has no precedent to copy
- **where**: `src/domain.objects/GeneratorConfig.ts`, `src/domain.operations/config/getConfig/readConfig.ts`
