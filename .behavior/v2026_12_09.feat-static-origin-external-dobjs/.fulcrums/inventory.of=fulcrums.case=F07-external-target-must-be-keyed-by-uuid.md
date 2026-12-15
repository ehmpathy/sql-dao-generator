# F07 — a ref to an external target needs that target keyed by uuid

## .the fork
an external ref persists as `<name>_uuid`, the one id that crosses services. a target keyed by another attribute (`primary = ['slug']`), or one that declares no `primary`, breaks that:
- (a) accept it; the upsert reads `ref.uuid`, which is `undefined` for a `{ slug }` ref, and writes a silent null
- (b) refuse at generate time unless the target declares `primary = ['uuid']` and a `uuid` attribute
- (c) persist the target's declared primary, whatever its shape, in one column per key

## .taken
(b), for a declared ref. an absent `primary` is refused too. an implicit `xUuid` is not checked: the consumer passes the uuid string itself, so no `.uuid` is read off a value the target's key shapes (c21).

## .why
- (a) is a silent data loss, the worst failure shape
- the generator reads `decorations.primary` on the target, so the check is cheap and fires before any file is written
- `domain-objects` `getPrimaryIdentifier` throws on an absent `primary` (`getPrimaryIdentifier.js:26-31`), so no uuid default exists to lean on; a stated default here would be invented
- (c) widens scope past the issue, which asks for `_uuid` alone

## .rework
clean: one guard in the relationship pass. a move to (c) later adds column shapes, and ripples to the upsert, cast, and finds, so it would be its own behavior.

## .confidence — 85%
the low part: a consumer whose external owner keys by uuid but never declared `primary` hits a refusal it must answer with one line. the error names that line.

## .where
`1.vision.experience.case=7.external-target-without-uuid-primary-is-refused.md` · inventory cell c20

## .verdict
— (awaits review).
