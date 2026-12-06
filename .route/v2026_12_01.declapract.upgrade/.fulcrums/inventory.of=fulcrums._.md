# inventory.of=fulcrums

| case | title | rework | status | confidence |
|---|---|---|---|---|
| F1 | set `"private": false` explicitly | clean | best-guessed | 95% |
| F2 | restore example fixture to HEAD, not regenerate | clean | taken; doubt closed (all 539 fixture lines import-shaped) | 90% |
| F3 | keep `.dpdmrc.yaml` as HEAD has it, though one entry matches a prod dep | clean | best-guessed | 80% |
| F4 | defer the revival of the orphaned `contract/commands/generate.test.ts` out of this route | clean | best-guessed | 88% |
| F5 | restore the `procedure-fns` depcheck ignore, rather than migrate the generated daos off it | clean | best-guessed | 85% |

- `inventory.of=fulcrums.case=F1-set-private-false-explicitly.md`
- `inventory.of=fulcrums.case=F2-restore-example-fixture-over-regenerate.md`
- `inventory.of=fulcrums.case=F3-keep-dpdm-exclusions-that-match-a-prod-dep.md`
- `inventory.of=fulcrums.case=F4-defer-orphaned-contract-generate-test.md`
- `inventory.of=fulcrums.case=F5-restore-procedure-fns-ignore-over-migrate.md`
