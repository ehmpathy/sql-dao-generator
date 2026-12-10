# F10 · the barrel lookup's leaf operations stay private in one file

- **fork**: (a) keep the small leaves (the path walk, the re-export chain walk, the message builders) unexported in `getDomainObjectsBarrel.ts`, beside the one export · (b) split each leaf into its own file under `getConfig/`, split communicator from transformer · (c) wrap `introspect` and `readFileSync` in a `UserInputError` that names the barrel
- **taken**: (a). the leaves have exactly one caller, so a file each adds import edges and no reuse; the extractions that earn a name (the messages, the pick, the check) are named and read as a sequence in the orchestrator. a split fires when a second caller appears
- **on (c)**: `introspect` does not throw on a syntax fault or an unread path; it reaches fewer names, so the check already refuses with the barrel named. `readFileSync` runs only on a file `statSync` just found as a file, and the chain walk reads files the barrel itself names; an unreadable file there is a permission fault, which the raw error names by path
- **on the chain walk**: the walk is a breadth-first recursion with a `seen` list. it reads as one idea (follow every relative re-export, stop at a repeat), so the loop and the check stay together
- **rework**: clean. each leaf lifts into its own file with no change to the export
- **confidence**: 78%. the repo's one-operation-per-file rule is read here as applied to exports, not private leaves
- **where**: `src/domain.operations/config/getConfig/getDomainObjectsBarrel.ts`
