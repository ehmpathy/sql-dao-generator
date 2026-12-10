# F12 · the barrel check reads the names of the objects the daos are made for; a referenced object that `exclude` removed is not probed

- **fork**: (a) check the names in the metadatas that survive `for.objects.exclude` · (b) check the union of those names and every name a generated dao imports through a unique-key reference (`getReferencedDomainObjectNames`)
- **taken**: (a). a dao imports a name through a unique-key reference, and the reference relies on the referenced object's own metadata; an object that `exclude` removed has none, so the relationship for the referrer is unsound before the barrel is read. whether `exclude` can reach this case is unprobed
- **rework**: clean. (b) feeds one more name list to the same check in `readConfig`; no output changes
- **confidence**: 60%. the break is real only if an excluded object is a unique-key reference target, a layout this repo has no fixture for
- **where**: `src/domain.operations/config/getConfig/readConfig.ts`, `src/domain.operations/define/databaseAccessObjects/getReferencedDomainObjectNames.ts`
