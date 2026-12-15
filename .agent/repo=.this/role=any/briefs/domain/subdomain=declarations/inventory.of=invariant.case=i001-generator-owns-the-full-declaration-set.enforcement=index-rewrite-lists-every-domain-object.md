# i001 enforcement — the index is rewritten from the full list, every run

- **abstraction:** the save step writes every file the definer returns, and the definer returns one index built from every domain object. no path reads the on-disk index to decide whether to keep it.
- **devtime:** `saveGeneratedSqlSchemaGeneratorCodeFiles.integration.test.ts`, `[i001]` cases. red without the enforcement: a save over an index with a hand-written line, or over a marked index, must leave the full generated list.
- **devtime:** `defineSqlSchemaGeneratorCodeFilesForDomainObjects.integration.test.ts`, `[i001]` case: the index lists every domain object, and the definer returns no second index.
