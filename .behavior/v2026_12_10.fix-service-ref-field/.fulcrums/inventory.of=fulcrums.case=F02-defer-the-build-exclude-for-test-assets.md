# fulcrum F02 — defer the build exclude for test assets

## .the fork
- A: add `**/.test.assets/**/*` to `tsconfig.build.json` `exclude` in this pr, so the new fixture (and the extant `exampleProject`) no longer compile into `dist/`
- B: leave the build config as is, catch the gap as a dream (`.dream/v2026_12_10.fix.build-compiles-and-ships-test-assets.md`), and fix it on its own route

## .taken
B.
- the gap is unconfirmed: `dist/` is not built in this worktree, so I saw no emitted test asset. the build config reads as if it ships them (`src/**/*.ts` included, no exclude matches `.test.assets`; `package.json` `files` is `/dist`)
- the exclude changes what the package publishes; the wish is one cast line plus its clamp
- the new fixture adds three tiny files beside the extant ones, so this pr adds no new class of defect

## .rework
clean — a one-line config edit plus a `dist` check, on a route of its own. no work is built on top of it.

## .confidence
85%. the residual: the one-line exclude may be safe and clean enough to take now (scouts-honor), and I judged it outside the wish without a `dist` build to see the real harm.

## .where
`tsconfig.build.json` · `.dream/v2026_12_10.fix.build-compiles-and-ships-test-assets.md`

## .verdict
awaited.
