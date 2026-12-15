# fulcrum F04 — dispute level-3 concerns that ask for prod change

## .the fork
round i002 level 3 (r10, r11) asks for changes beyond a test-only route:
- r11 blocker.2: route the hydrated-view alias sites (`defineQuerySelectExpressionForSqlSchemaProperty:86,124`) through `getOneDbObjectKeyForProperty`
- r11 blocker.3: declare `helpful-errors` in `peerDependencies`; drop the readme pin
- r11 blocker.1: a seam invariant test, cast keys vs select columns, over all example projects, itemized `[i00n]`
- r10 blocker.1: execute the generated cast with null and non-null values
- r10 blocker.4 / r10 nitpick.3: the `generate` hop, and a generator-side check for the dependency

- A: do each in this pr
- B: dispute each with evidence, catch the real ones as a dream

## .taken
B.
- alias reroute and peerDependencies change prod code and the package contract; the wish says no prod change, and a peer-dependency change is a major-version event for every consumer
- seam invariant and executed cast are a larger test than this route's wish; the cure has real value, so it is caught as a dream
- `generate` hop: needs the absent database (F03)

## .rework
clean — all additive and later.

## .confidence
75%. the residual: the human may want the seam invariant in this pr.

## .where
`5.1.execution.from_vision.yield.md` · round i002 given files r10, r11

## .verdict
awaited.
