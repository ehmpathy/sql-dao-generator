# F11 · the barrel check stays a cheap read; its heuristic edges are recorded, not rebuilt

- **fork**: (a) keep the check as a text read plus `introspect`, with the edges recorded · (b) rebuild it on the typescript checker under the consumer's tsconfig · (c) drop the barrel and import each dao from the file that declares its object
- **taken**: (a). each edge below is a known false pass or false refusal of a heuristic, and each is bounded by what v0.14.0 did (no check at all). (b) and (c) are the wisher's call, since (b) moves `typescript` to a runtime dependency and (c) changes the generated output of every repo
- **the edges, one line each**
  - the alias probe reads `node_modules` up the dir tree, so a package not yet installed reads as an alias and warns. the real discriminator is the tsconfig `paths`, which is (b)
  - the invariant "each generated dao import resolves to an export" lives in the jsdoc of `getDomainObjectsBarrel`. this repo declares no invariant inventory, so there is no entry to cite; a new inventory is a wider change than the wish
  - `getDomainObjectsBarrel` warns by `console.warn`, as its peer config reads print their own notices; the notice of the picked barrel prints in the save step, since `domainObjectsVia` is the one field that step reads (F08)
  - detection prefers `src/domain` over `src/domain.objects` by design (F02); a stale `src/domain` shim is caught by the export check
  - `String.replace` of `$PATH_TO_DOMAIN_OBJECT` swaps the first occurrence only, and each generated dao file carries exactly one, since each emit site writes one import line
  - the `package.json` and lockfile bumps in the tree were present before this work and ride along; the pr body names them
- **rework**: clean for each edge. (b) replaces the check body and adds a dependency
- **confidence**: 70%. the edges are bounded, and their frequency in consumer repos is not measured
- **where**: `src/domain.operations/config/getConfig/getDomainObjectsBarrel.ts`, `src/domain.operations/save/saveGeneratedDatabaseAccessObjectCodeFiles.ts`
