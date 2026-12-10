# F04 · a barrel is found iff `<path>.ts` or `<path>/index.ts` exists

- **fork**: which files count as the barrel behind a path
  - (a) `.ts` and `/index.ts` · (b) also `.tsx`, `.js`, `.d.ts` · (c) ask tsc's module lookup
- **taken**: (a). the generated daos are `.ts` and import with a relative path, so these two are the forms a domain barrel takes in practice. (c) pulls tsconfig into config read for no case seen
- **rework**: clean. add an extension to the list
- **confidence**: 88%
- **where**: the barrel lookup
