# F10 — new test files are staged at commit time, and the declared-ref token stays camel-cased

## .the fork
- a: stage the two new test files at the commit, and keep one camel-cased token source for the declared-ref branch
- b: stage now, and drop `camelCase` from the declared-ref token to keep the old bare `replace` form

## .taken
a.

## .why
- a stage is a commit-time act; the human's global block on mechanic git operations refuses `git.stage.add` now, and the commit stages the files by path
- the token names a bound parameter inside generated code; the query function and the where clause now read one source, so the two agree for any name, and no extant snapshot moved

## .rework
clean — stage on grant; or one line to drop `camelCase`, then a resnap if a fixture hits it.

## .confidence
80%.

## .where
`getOneQueryTokenForSoloProperty.ts`.

## .verdict
open — for the wisher at the end.
