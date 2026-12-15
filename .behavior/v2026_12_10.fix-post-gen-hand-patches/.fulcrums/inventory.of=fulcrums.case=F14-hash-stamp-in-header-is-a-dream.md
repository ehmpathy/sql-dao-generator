# F14 — a hash stamp in the generated header is a caught dream, not a change now

## .the fork
a reviewer proposes a hash of the generated body in the index header: rewrite only when the body still matches, refuse on a mismatch. options:
- (a) add the hash stamp now
- (b) keep F10 (header means rewrite, marker means keep), and catch a dream

## .taken
(b). a consumer's formatter or linter changes the bytes of a generated file, so the hash would mismatch on a file nobody hand-edited, and the run would refuse a clean tree. the marker already gives the opt-out. dream: `.dream/v2026_12_10.design.hash-stamp-for-generated-declarations-index.md`.

## .rework
clean — a header line and one comparison; the marker path is untouched.

## .confidence — 60%
the hazard is real; the cure risks a false refusal in every repo that formats generated code.

## .where
`src/domain.operations/save/asVerdictOfDeclarationsIndex.ts`
