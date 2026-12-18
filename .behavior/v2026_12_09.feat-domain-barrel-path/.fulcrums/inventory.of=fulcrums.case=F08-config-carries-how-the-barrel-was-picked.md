# F08 · the config carries how the barrel was picked

- **fork**: (a) `GeneratorConfig.generates.daos.using` gets `domainObjects` and `domainObjectsVia` · (b) `domainObjects` alone, and the stdout line re-reads the yml to learn whether the key was set · (c) print the line from `readConfig` itself
- **taken**: (a). the pick is made once, at config read, and the line is printed at the fill site under the 🔨 header, where the vision places it. a config that holds the how beside the what needs no second read of the yml and no print from a read operation. `domainObjectsVia` is a resolved value, never a user key
- **cost**: one more field on an internal object; a test fixture that builds a config by hand adds two lines
- **rework**: clean. merge the two fields into one object, or move the print
- **confidence**: 90%
- **where**: `src/domain.objects/GeneratorConfig.ts`; set in `readConfig.ts`; read in `saveGeneratedDatabaseAccessObjectCodeFiles.ts`
