# F11 — a one-to-one transform in `readConfig` stays inline

## .the fork
`readConfig` builds `absoluteSearchPaths` and the list of generated names with `flatMap((x) => [f(x)])`. a reviewer reads that as a one-to-one transform in disguise and asks for a named transformer. options:
- (a) extract each into a named transformer (`getAllAbsolutePathsOfSearchPaths`, `getAllDomainObjectNames`)
- (b) leave both inline: the line names its product (`absoluteSearchPaths`, `names:`), and the repo bans the plain per-element verb, so `flatMap` with a one-element array is the sanctioned form

## .taken
(b). the first line is extant code the change did not author. the second is a one-field pick; an extraction would be a file whose body is shorter than its header. the rule against decode friction targets logic a reader must simulate, and neither line has any.

## .rework
clean — two small files and two call sites.

## .confidence — 70%
a nitpick; the extraction is cheap, and a reviewer may rule it a fair call.

## .where
`src/domain.operations/config/getConfig/readConfig.ts`
