# F3 — keep `.dpdmrc.yaml` as HEAD has it, though one entry matches a prod dep

## the fork

- keep both extant entries (`joi`, `domain-objects/dist/instantiation`) as HEAD has them
- remove `domain-objects/dist/instantiation`, since its regex also matches the prod copy
- narrow it to the old copies: `domain-objects@0\.31\.[0-9]+/node_modules/domain-objects/dist/instantiation`

## taken

keep, untouched. the rule brief for this file, `rule.forbid.dpdm-exclude-change`, contradicts itself on this exact case: its "if you see a prod dep in the exclude array" section says remove it, while its enforcement list says "removal of prod dep from exclude = blocker". the entry predates this upgrade (e3f87f7). an edit to the list is the human's call.

## evidence for the human

three trial runs of `rhx git.repo.test --what lint --mode apply`, each reverted after:
- entry narrowed to the 0.31.x copies → passed
- `domain-objects` entry removed → passed
- `joi` entry also removed → passed

so neither entry excludes any cycle reachable from `src/` today. the prod copy, `domain-objects@0.34.0`, is imported by `src/` and passes with no exclusion; a hand trace of its `dist/{instantiation,manipulation,reference}` requires agrees. the `joi` pass is no proof of traversal depth, since no file in `src/` imports rhachet or declapract.

## rework

clean: one or two lines in `.dpdmrc.yaml`, then `rhx git.repo.test --what lint --mode apply`.

## confidence: 80%

the evidence favors removal of both entries as dead weight; the 20% gap is the brief's own contradiction, which only its owner can settle.

## where

`.dpdmrc.yaml`; dream `dreams/v2026_12_01.fix.dpdm-exclude-scope-domain-objects-to-old-versions.md`.

## verdict

ruled by the driver, 2026-12-06: **upheld — keep both entries untouched**. the trial runs show both are dead weight, but the brief that governs this file grades "removal of prod dep from exclude" a blocker, and its own fix section contradicts that; a driver does not settle a brief's contradiction by edit. the entries cost naught today (lint passes either way), so the cautious side loses no proof. the removal and the brief's contradiction ride the dream `v2026_12_01.fix.dpdm-exclude-scope-domain-objects-to-old-versions.md`. open to the director's review.
