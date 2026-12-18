# F13 · small test-style and render calls stay as written; each is a clean rework

- **fork**: (a) keep the oclif wrap as rendered, the stable `[caseN]`/`[tN]` ids in place, one save run per `when`, and the two small unit suites without labels · (b) shorten the refusal to dodge oclif's wrap, renumber the ids, share one save run, add labels
- **taken**: (a). the wrap is the real contract a dev meets, and the tried paths name the fix. the ids are cited by snapshot keys and route files. the save run is milliseconds on a temp dir; a shared run couples three scenarios. the unit suites have one scenario per given
- **rework**: clean. each of (b) is a local test or message edit with no caller
- **confidence**: 75%. a reviewer may prefer the monotonic ids or the shared run; no harm ships either way
- **where**: `src/contract/commands/__snapshots__/generate.acceptance.test.ts.snap`, `src/domain.operations/save/saveGeneratedDatabaseAccessObjectCodeFiles.integration.test.ts`, `src/domain.operations/config/getConfig/getAllNamesOfDomainObjectMetadatas.test.ts`, `src/domain.operations/save/asDomainObjectsBarrelNotice.test.ts`
