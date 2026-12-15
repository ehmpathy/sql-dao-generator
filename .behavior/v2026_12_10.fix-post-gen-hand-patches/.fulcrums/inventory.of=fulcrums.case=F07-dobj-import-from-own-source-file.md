# F07 — each dao imports its dobjs from their own source files

## .the fork
every generated dao imports dobjs from one hardcoded barrel, `src/domain` (`saveGeneratedDatabaseAccessObjectCodeFiles.ts:47`, with a TODO: "get this from domain objects metadata, per domain object"). a dobj declared outside the barrel (e.g. `src/access/svcs/`) gets a broken import. options:
- (a) a config key for the barrel path — still one barrel, still `rule.forbid.barrel-exports`
- (b) look up the file introspection found each dobj in; emit one import per source file

## .taken
(b). `DomainObjectMetadata` carries no path, so a `sourcePathByDomainObjectName` lookup is built at extraction (introspect per search path) and handed to the save step beside the metadata. a dobj name found in two source files fails loud before any write, with both paths; the lookup never picks one silently.

## .rework
clean — the placeholder `$PATH_TO_DOMAIN_OBJECT` becomes one placeholder per dobj name.

## .confidence — 80%
unverified that introspect-per-file costs no extra wall time on a large consumer; it may parse shared imports once per file. the integration test times the example project.

## .where
`1.vision.yield.md` → patch 5.
