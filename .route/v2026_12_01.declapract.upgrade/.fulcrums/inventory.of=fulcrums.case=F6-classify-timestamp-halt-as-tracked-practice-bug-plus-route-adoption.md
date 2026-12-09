# F6 — classify the timestamp halt (C1): practice bug (tracked upstream) plus a route adoption candidate

## .the fork

the new `husky` timestamp hook refused this repo's first commit on a test that asserts on iso instants.

- A: repo quirk (the test's literals) + adoption candidate (the upgrade route probes staged files with the hook before the commit stone)
- B: practice bug (the practice prescribes a cure it does not ship) + the same route adoption candidate

## .taken, and why

B. the hook's zero-exemption law is intended (upstream `rule.forbid.timestamp-hook-exemptions.md:15-17`), so the halt itself is no bug. but upstream issue #958 (open) states the gap this repo hit: the hook prescribes an instant built from parts and a snapshot mask, and ships the tool for neither, so each adopter writes a local copy (this repo did: `asIsoInstant`). its peer #921 covers the first-hit-only report, which forced a hand grep here. A was the first guess, before the issue search; the search moved the call.

## .rework, and why it is clean

a reclassification moves one entry in `3.4.reflect.cicd.defects.yield.md`; no code or test depends on it. once #958 ships, the local helper can swap for the shipped one in one file.

## .confidence, and why not higher

92%. the remainder: a reader could still call the literal-laden test a repo quirk, since the hook's own header in this repo names the cure; the label matters less than the feedback, which is already filed upstream.

## .where

- `3.3.repair.cicd.defects.yield.md` (C1)
- `3.4.reflect.cicd.defects.yield.md`
- `src/domain.operations/define/databaseAccessObjects/daoCasts.behavior.test.ts`
- ehmpathy/declapract-typescript-ehmpathy#958, #921

## .verdict

ruled by the driver, 2026-12-06: **upheld — practice bug, tracked upstream, plus a route adoption candidate**. three open upstream issues name this repo's exact experience: #958 (no helper for the prescribed cure), #921 (first hit only), #945 (no sweep tool). no new upstream issue is owed; the route half rides `.dream/v2026_12_06.reseed.declapract-upgrade-route-probes-precommit-hooks-before-commit.md`. open to the director's review.
