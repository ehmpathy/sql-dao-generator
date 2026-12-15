# F09 — a stale sql-schema-generator fails loud before any write

## .the fork
once declarations import extensionless (F04), they load only under a sql-schema-generator that registers tsx's esm hook. consumers install sql-schema-generator themselves (svc-proknow pins `0.25.2`). a consumer who bumps this generator alone would hit an esm module-lookup error from deep inside sql-schema-generator, which names neither the cause nor the fix. options:
- (a) a `peerDependencies` floor — npm warns at install, pnpm may not fail; the run still breaks with the opaque error
- (b) before any write, read the installed sql-schema-generator version from the consumer's root; below the floor, throw a `ConstraintError` that names the floor and the install command, in the shape `asHelpfulSqlSchemaGeneratorError.ts` already uses for an outdated sql-schema-generator
- (c) both

## .taken
(c). the peer floor tells the package manager; the runtime check is the one gate every run passes.

## .rework
clean — one check at the top of the generate command, one `package.json` line.

## .confidence — 80%
unverified: how the check finds the installed version under pnpm's layout (`require.resolve('sql-schema-generator/package.json', { paths: [config.rootDir] })` is the candidate). the test: a fixture root that pins an older version gets the loud error and no file written.

## .where
`1.vision.experience.case=5.declarations-typecheck-and-load.md`.
