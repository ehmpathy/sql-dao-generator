# F12 — the absent-dobj refusal has no acceptance case; the ambiguous-name refusal does

## .the fork
a reviewer asks for an end-to-end case through `bin/run` for each of two refusals, as [t5] and [t6] have. options:
- (a) add a case for each
- (b) add the reachable one, and catch a dream for the other

## .taken
(a) for the ambiguous name: `[t8]` of `generate.acceptance.test.ts` clones the example project, copies a dobj file to a second name, and snapshots the refusal.
(b) for the absent dobj: `readConfig` finds each dobj by a search of `for.objects.search`, so a dobj it found always has a source file. no cli path reaches the throw; it guards a caller that hands the save step a hand-built lookup. the cell is itemized as an alterpath in `case=_`; the dream is at `.dream/v2026_12_10.test.acceptance-for-ambiguous-and-absent-dobj-refusals.md`, with a symlink in the route's `dreams/`.

## .rework
clean — one new case once a second entry point exists; no code change.

## .confidence — 80%
the throw is a guard, and the message and throw point are tested at unit and integration level. a reviewer may rule that an unreachable guard still owes a drive.

## .where
`src/contract/commands/generate.acceptance.test.ts`
