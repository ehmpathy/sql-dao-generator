# F03 — patch 2 root cause is `IsoTimeStamp` metadata

## .the fork
on main, an updatable entity that declares `createdAt?: Date` gets `created_at` selected, cast, and returned from upsert (`locomotiveDao` fixture). the issue's symptom — only `id, uuid` — fits a dobj that does not declare the time fields. why would it not?
- (a) it declared `createdAt?: IsoTimeStamp`, per `rule.forbid.any-time`; the generator throws `expected DATE but received NOMINAL` (`defineSqlSchemaRelationshipForDomainObject.ts:62`), so the author dropped the field and hand-added it in the dao
- (b) the author never declared it; the generator cannot emit a key `HasMetadata<T>` does not carry, so the dobj is the fix, not the generator

## .taken
fix (a): accept `IsoTimeStamp` on the reserved time columns (`created_at`, `effective_at`, `updated_at`) and cast with a new `asFromDatabase.isoTimeStamp`. document (b) in the readme. user-declared `IsoTimeStamp` fields stay with the extant dream `.dream/v2026_09_21.feat.map-branded-nominals-to-their-true-column-types.md`.

## .rework
clean — widen to all nominal fields later without a contract break.

## .confidence — 70%
the reporter's dobj is unseen. evidence for (a): a peer repo (svc-notifications) filed a seed for exactly this throw; the house time rule makes (a) the path a rule-follower walks.

## .where
`1.vision.yield.md` → patch 2.
