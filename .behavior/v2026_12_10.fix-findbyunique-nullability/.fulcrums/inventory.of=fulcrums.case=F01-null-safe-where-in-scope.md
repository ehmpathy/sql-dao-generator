# F01 — the null-safe where clause is in scope, not only the input type

## .the fork
- a: widen the dao input type to `T | null` and stop there — the issue's literal ask
- b: widen the type AND emit `(col = :x OR (col IS null AND :x IS null))` for each nullable key

## .taken
b.

## .why
- with a alone, `findByUnique({ city: null, … })` compiles and then never matches: `NULL = NULL` is unknown in sql
- the schema's upsert already treats null as a matched value on a nullable unique column
  (`sql-schema-generator@0.25.3` `castPropertyToWhereClauseConditional.js`), so a findByUnique that does not would miss records upsert dedupes onto
- the same clause makes sql-code-generator type the query input `T | null` (it unions each token occurrence; `defineTypescriptTypesForQuery.js`), which removes the cast the issue's workaround needed

## .rework
clean — one where-condition branch in `defineDaoFindByMethodCodeForDomainObject`; no caller hardened against it.

## .confidence
95% — every premise was read from source, none inferred.

## .where
`src/domain.operations/define/databaseAccessObjects/defineDaoFindByMethodCodeForDomainObject.ts` (whereConditions, parameters)

## .verdict
ruled 2026-12-10 by the director: the taken choice is right. approval carries one condition, that EXPLAIN proves the unique index still serves the null-safe where (see the 5.1 yield).
