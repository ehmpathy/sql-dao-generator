# F08 — the test form stays: a table for the token transformer, facet-rich `then` blocks, labels in write order

## .the fork
- a: keep the `TEST_CASES` table for the token transformer, the multi-facet `then` blocks, and the `[t0b]`/`[t3]`/`[t4]`/`[t2]` labels
- b: rewrite the table into given/when/then, split each facet into its own `then`, renumber the labels

## .taken
a.

## .why
- the table is the repo's prescribed form for a pure transformer
- each multi-facet `then` asserts one outcome through its facets; a split repeats the shared call or drops the link
- a label rename rewrites snapshot keys for an order no reader tracks

## .rework
clean — a mechanical restructure, then a resnap.

## .confidence
80%.

## .where
`getOneQueryTokenForSoloProperty.test.ts`, `defineDaoFindByMethodCodeForDomainObject.test.ts`, `generate.integration.test.ts`.

## .verdict
open — for the wisher at the end.
