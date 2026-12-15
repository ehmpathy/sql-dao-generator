# F02 — null-safe find predicate form

## .the fork
a nullable unique column must match a null input in `findByUnique`, as the upsert already does. two sql forms:
- `col IS NOT DISTINCT FROM :v` — one use of the param, so postgres types it from the column. but no btree opclass carries it, so the column drops out of the index condition: a filter after the prefix `=` columns of a composite key, a full scan for a single-column key
- `(col = :v OR (col IS NULL AND :v IS NULL))` — the upsert's own form (`castPropertyToWhereClauseConditional.js`); both arms are btree-indexable. risk: the bare `:v IS NULL` may leave postgres unable to type the param, if each `:v` becomes its own `$n`

## .taken
the upsert's form, only on nullable columns; non-null columns keep `=`. the bare arm always carries a cast to the column's sql type, which the generator already knows from the sql schema relationship: `(col = :v OR (col IS NULL AND :v::varchar IS NULL))`.

why always: yesql's `pg` (the `prepare` sql-code-generator imports) numbers each occurrence of a name anew (`yesql.js:33-38`), so the bare arm is its own `$2` with no type context. yesql passes `::` through untouched (`prefix !== ':'`), so the cast lands intact. sql-code-generator types a repeated token per occurrence (`extractInputVariablesFromQuerySql.js:40`, whose own example is `(:until is null OR … <= :until)`).

## .rework
clean — one expression in `defineDaoFindByMethodCodeForDomainObject.ts`.

## .confidence — 80%
verified: the bind (one `$n` per occurrence), the cast pass-through, and the merge (sql-code-generator unions each occurrence's type, `defineTypescriptTypesForQuery.js:19-30`; the dao's own param keeps `string | null`). unverified: the live match, settled by `generate.integration.test.ts`. the provision step (`generate.test.ts`, which runs sql-code-generator) settles both; the live-db test (`generate.integration.test.ts`) settles the match.

## .verdict history
first taken as `IS NOT DISTINCT FROM`; re-decided at the vision's self review `has-questioned-requirements`, on the index cost: a lookup's speed is permanent, a param-type error is caught at provision.

## .verdict — retired
the director moved patch 1's find half out of this route: milestone M1.1.6B owns the `findByUnique` params. no fix here acts on this fork. the findings above stay for M1.1.6B: the indexable form, the per-occurrence bind, the forced cast, and the union merge.

## .where
was `1.vision.yield.md` → patch 1; now out of scope.
