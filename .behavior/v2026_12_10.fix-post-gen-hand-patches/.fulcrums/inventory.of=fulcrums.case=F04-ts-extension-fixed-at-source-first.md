# F04 — `.ts` extension fixed at its source first

## .the fork
the declarations index and per-dobj files import siblings as `./x.ts` (added in #48, `e3f87f7`, beside a `"type": "module"` package.json). a consumer whose tsc includes that dir fails TS5097. sql-schema-generator loads the file via `require('tsx/cjs')` + native `import()` (`bin/run`, `readDeclarationFile.js`); native esm resolves only explicit extensions. options:
- (a) emit extensionless here alone — likely breaks every `npx sql-schema-generator generate`
- (b) fix sql-schema-generator to register tsx's esm hook too, release it, then emit extensionless here and bump the dep
- (c) suppress TS5097 in the generated files
- (e) emit `./x.js` — tsc resolves a `.js` specifier to the sibling `.ts` in every resolution mode, and TS5097 never fires, so no upstream change; works only if the extant loader also resolves `.js` to the `.ts` file. native esm with type strip does not; tsx's resolver does, so it turns on which loader actually reads the file
- (d) set `NODE_OPTIONS=--import tsx` in our own invocation — consumers also run sql-schema-generator directly (svc-proknow `generate:schema`), so it fixes one door of two

## .taken
probe (e) first, as a gate set by the director (its F12): no sql-schema-generator work starts until the probe has run and failed. the probe: one template change, run `generate.test.ts`. expect it to fail (~25%): `readDeclarationFile.js` is a bare native `import()`, `tsx/cjs` hooks only `require`, and on node `v22.21.0` (`.nvmrc`) native type strip loads the `.ts` — and native esm never resolves `.js` to a `.ts`. that is why #48 needed `.ts`. the probe costs one run, so it still goes first. if sql-schema-generator@0.25.x loads `./x.js`, ship (e) — no upstream release, no F09 floor. else (b): the cause is the loader, so fix it at its source.

## .probe result — 2026-12-10, failed as expected
both definers emitted `./x.js`; `generate.test.ts` (the real sql-schema-generator@0.25.3, node v22.21.0) failed: `ERR_MODULE_NOT_FOUND`, cannot find `.../declarations/asyncTaskPredictStationCongestion.js` imported from `index.ts`. native esm never resolves a `.js` specifier to a `.ts` file. the probe edit is reverted. option (e) is dead; the way is (b): fix the loader at sql-schema-generator.

## .rework
clean — the emitted specifier is one template string in two definers.

## .confidence — 70%
unverified that the tsx esm hook resolves extensionless `.ts` under a `"type": "module"` dir. `generate.test.ts` — the provision step `test:unit` and `test:integration` run first (`jest.provision.config.ts`) — runs the real `generate()`, sql-schema-generator included, against the example project, and settles it. tsx exports the hook: `tsx/esm` and `tsx/esm/api`. if (b) cannot land, fall back to keep `.ts` and say so in the pr.

## .where
`1.vision.yield.md` → patch 5.
