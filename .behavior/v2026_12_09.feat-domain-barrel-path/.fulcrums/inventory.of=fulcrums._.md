# inventory.of=fulcrums

| case | title | rework | status | confidence |
|---|---|---|---|---|
| F01 | key name and home: `generates.daos.using.domainObjects` | clean | best-guessed | 80% |
| F02 | no key → detect over `[src/domain, src/domain.objects]`, in that order | clean | best-guessed | 85% |
| F03 | an unfound barrel refuses at generate time, before any write | clean | best-guessed | 90% |
| F04 | a barrel is "found" iff `<path>.ts` or `<path>/index.ts` exists | clean | best-guessed | 88% |
| F05 | generate stdout names the chosen barrel and whether it was detected or configured | clean | best-guessed | 82% |
| F06 | the new refusal exits 1, as its peer refusals do; the exit-2 fix is a dream | clean | best-guessed | 90% |
| F07 | introspect the chosen barrel; refuse when it lacks a name the daos import, with no fallthrough | clean | best-guessed | 75% |
| F09 | the export check warns, then proceeds, when a barrel's re-export chain reaches a path alias; the exact check is the wisher's call | clean | best-guessed | 55% |
| F11 | the barrel check stays a cheap read; its heuristic edges are recorded, not rebuilt | clean | best-guessed | 70% |
| F10 | the barrel lookup's leaf operations stay private in one file, and a raw read fault is not wrapped | clean | best-guessed | 78% |
| F12 | the barrel check reads the names of the objects the daos are made for; an excluded but referenced object is not probed | clean | best-guessed | 60% |
| F13 | small test-style and render calls stay as written: the oclif wrap, stable case ids, one save run per when, unlabeled small unit suites | clean | best-guessed | 75% |
| F08 | `GeneratorConfig` carries `using.domainObjectsVia` (DETECTED / CONFIGURED) beside `using.domainObjects`, so the stdout line reads the config alone | clean | best-guessed | 90% |
