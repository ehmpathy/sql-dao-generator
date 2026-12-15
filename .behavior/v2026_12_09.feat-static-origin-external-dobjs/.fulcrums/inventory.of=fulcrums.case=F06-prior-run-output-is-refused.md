# F06 — prior-run output for a now-external dobj: no special case in this behavior

## .the fork
a prior run left a dao, schema declaration, and hydrated view for a dobj that now declares `origin`. generate could:
- (a) refuse before any write, and name each found path and the fix
- (b) warn in stdout and proceed
- (c) delete the found paths
- (d) no special case: leave the output, as the generator does today for any dobj that leaves generation

## .taken
(d), plus a caught dream for generator-wide orphan detection.

## .why
- the orphan defect is general and extant: a dobj deleted from `domain.objects/`, or cut by `exclude`, leaves the same output on disk, and its stale dao compiles and writes the same way. `rule.forbid.invented-output-dirs` already names it ("a dir abandoned in a later release leaves an orphan")
- (a) and (b) patch one corner of that defect, so the corners disagree: delete a dobj and generate proceeds, mark it external and generate stops. that is a surprise (`rule.forbid.surprises`)
- (c) breaks the write-only invariant
- the fix that would actually close the defect covers every way a dobj leaves generation, which is wider than this wish

## .rework
clean: (a) is one pre-write check in `generate.ts`, should the wisher want the corner fixed now.

## .confidence — 70%
a consumer who took the issue's option 1 meets this on upgrade. the cost is a hand delete they would also owe for a deleted dobj today.

## .where
`1.vision.experience.case=_.md` c19 · the retired demo: `archive/1.vision.experience.case=7.prior-run-output-for-external-is-refused.md` · the dream: `dreams/v2026_12_10.dream.detect-orphan-output-for-any-dobj-that-leaves-generation.md`

## .verdict
— (awaits review). first best-guessed as (a); retired to (d) in the requirements self-review, as scope creep.
