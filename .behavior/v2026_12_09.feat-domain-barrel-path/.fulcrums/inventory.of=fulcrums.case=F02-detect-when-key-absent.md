# F02 · no key → detect over `[src/domain, src/domain.objects]`

- **fork**: what an absent key means
  - (a) keep `src/domain` only, as today · (b) require the key · (c) detect over a closed candidate list · (d) infer from the `for.objects.search` glob
- **taken**: (c), with `src/domain` first
  - `src/domain` first → every extant consumer's output is byte-identical
  - `src/domain.objects` second → the best-practice layout works with zero config, which is the issue's case
  - (a) leaves the defect; (b) breaks every extant config; (d) breaks on multiple globs or subdir globs (`src/domain.objects/nativeArrays/*.ts` in this repo's own test assets)
- **rework**: clean. the list is one constant; drop it to require the key
- **confidence**: 85%. detection is implicit, but over two named candidates the refusal lists in full
- **where**: the new barrel lookup, called from `readConfig`
