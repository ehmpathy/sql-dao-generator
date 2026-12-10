# F05 · announce the chosen barrel in generate's stdout

- **fork**: (a) one line under the dao header, `✔ [DETECTED|CONFIGURED] <path>, the domain objects barrel`, in the extant `saveCode` shape · (b) silent, as the import path speaks for itself · (c) a line only when detection picks a barrel other than `src/domain`
- **taken**: (a). detection is an implicit choice; one line makes it visible at the moment it acts, so a dev who sees an odd import can trace it to its source without a read of the generated files
- **cost**: every consumer's generate stdout gains one line. the generated files stay byte-identical (case=1); only the log changes
- **rework**: clean. delete one `console.log`
- **confidence**: 82%. (c) is quieter for extant consumers, but a line that appears only sometimes is harder to grep for
- **where**: `saveGeneratedDatabaseAccessObjectCodeFiles.ts` or `generate.ts`, beside the 🔨 header
