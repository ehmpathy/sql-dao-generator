# inventory.of=fulcrums

| case | title | rework | status | confidence |
|---|---|---|---|---|
| F1 | set `"private": false` explicitly | clean | ruled: upheld | 95% |
| F2 | restore example fixture to HEAD, not regenerate | clean | ruled: upheld (all 539 fixture lines import-shaped) | 90% |
| F3 | keep `.dpdmrc.yaml` as HEAD has it, though one entry matches a prod dep | clean | ruled: upheld, keep both entries | 80% |
| F4 | defer the revival of the orphaned `contract/commands/generate.test.ts` out of this route | clean | ruled: upheld, defer | 88% |
| F5 | restore the `procedure-fns` depcheck ignore, rather than migrate the generated daos off it | clean | ruled: upheld, restore | 85% |
| F6 | classify the timestamp halt (C1) as a practice bug tracked upstream (#958, #921, #945) plus a route adoption candidate | clean | ruled: upheld | 92% |

the driver ruled each, 2026-12-06, open to the director's review; each entry's `.verdict` carries its ground.

- `inventory.of=fulcrums.case=F1-set-private-false-explicitly.md`
- `inventory.of=fulcrums.case=F2-restore-example-fixture-over-regenerate.md`
- `inventory.of=fulcrums.case=F3-keep-dpdm-exclusions-that-match-a-prod-dep.md`
- `inventory.of=fulcrums.case=F4-defer-orphaned-contract-generate-test.md`
- `inventory.of=fulcrums.case=F5-restore-procedure-fns-ignore-over-migrate.md`
- `inventory.of=fulcrums.case=F6-classify-timestamp-halt-as-tracked-practice-bug-plus-route-adoption.md`
