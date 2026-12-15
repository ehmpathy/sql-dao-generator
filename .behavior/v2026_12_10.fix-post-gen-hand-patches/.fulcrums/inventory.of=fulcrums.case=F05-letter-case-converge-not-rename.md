# F05 — letter case: converge, never rename

## .the fork
the issue asks for PascalCase declaration filenames to stop TS1149 ghosts. the files are camelCase since 2021 (`27aaf86`) and match the const each exports (`export const locomotive`). options:
- (a) rename to PascalCase — the generator never deletes, so every consumer keeps the old file; on a case-insensitive fs an overwrite keeps the old name. that IS the ghost
- (b) keep camelCase; before each write, if the target dir has a file whose name differs only in letter case, rename it to the canonical name, then write

## .taken
(b) — converges every consumer to one name, idempotent on re-run.

## .rework
clean — a check in the declarations save path.

## .confidence — 75%
the reporter's ghost files are unseen; (b) covers any variant regardless of which side drifted.

## .where
`1.vision.yield.md` → patch 5.
