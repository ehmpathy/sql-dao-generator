# domain.term: barrel

term.chosen   = barrel
term.kind     = noun   # "the domain objects barrel" / "a barrel that lacks a name"
term.boundary = dao     # the barrel the generated daos import from; a consumer's own module
term.synonyms.forbidden:
- index
- entrypoint
- export hub
- domain folder

## .what
the one module a consumer's repo exports its domain objects from: `<path>.ts` or `<path>/index.ts`. every generated dao imports the domain objects it needs from it, through one path.

the generator never writes a barrel. it picks one, from the config key `generates.daos.using.domainObjects` or by detection over `src/domain`, then `src/domain.objects`, and checks that it exports every domain object the daos import.

## .refs
- `src/domain.operations/config/getConfig/getDomainObjectsBarrel.ts`
- `src/domain.operations/save/saveGeneratedDatabaseAccessObjectCodeFiles.ts` — fills `$PATH_TO_DOMAIN_OBJECT` from the picked barrel

## .reason
- `term=dao.barrel._.choice.reason.md` — etymology, the dispute over the lay word, evidence
