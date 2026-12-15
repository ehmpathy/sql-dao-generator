# F04 — any non-null `origin` marks a dobj external

## .the fork
- (a) `origin !== null` → external. the generator never parses or compares the value
- (b) compare `origin` to this repo's own `{org}/{service}` (from package.json), and treat a match as local

## .taken
(a).

## .why
the issue defines absent `origin` as owned by this service, so the owner omits the marker. (b) adds a second source of truth (package name) and a silent branch keyed on it.

## .rework
clean: a single predicate, `isExternalDomainObject`.

## .confidence — 85%
(b) would matter only if one declaration were shared by owner and consumer through a package. the issue's own example uses a consumer-side copy (`SvcHomeServicesHomeService`).

## .where
`1.vision.yield.md` § open questions

## .verdict
— (awaits review)
