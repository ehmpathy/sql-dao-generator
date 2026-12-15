# F04 — the null test casts its token to text

## .the fork
- a: `:x IS null` — invalid in postgres: the parameter has no type (`could not determine data type of parameter $2`)
- b: `:x::text IS null` — a typed parameter; sql-code-generator reads the cast token as a null test
- c: `col IS NOT DISTINCT FROM :x` — null-safe in one clause, but sql-code-generator 0.10.2 throws on it
- d: cast to the column's own sql type, e.g. `:x::varchar`

## .taken
b.

## .why
- a is what the first version shipped; only a live database refused it
- c is unusable on the pinned generator
- d needs each column's sql type threaded into the definer for no gain: the cast exists only to type a parameter that is tested for null, and the value reaches pg as text on the wire either way
- the equality branch `col = :x` keeps the column's own type, so the match itself is unchanged

## .rework
clean — one expression in the definer and its unit expectations.

## .confidence
85% — low because only string keys and one id key run against a live postgres here; a nullable numeric or date key is the unproven shape.

## .where
`defineDaoFindByMethodCodeForDomainObject.ts`, the null-safe branch of `whereConditions`.

## .verdict
open — for the wisher at the end.
