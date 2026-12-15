# F01 — unreproduced patches get clamps, not red→green

## .the fork
the wish wants each patch covered by a test that fails before and passes after. two halves of the issue do not reproduce:
- patch 1, upsert half: the upsert input reads `entity.prop` with no `as X` — on main, and at v0.12.0 (`defineQueryFunctionInputExpressionForDomainObjectProperty.ts:34`)
- patch 3: the enum cast reads `dbObject.status as Entity['status']` — on main (`getOneCastExpressionForProperty.ts:53`), and at v0.12.3 (`e8867d6`)

options: (a) a clamp that pins the correct shape and would go red if the defect were reintroduced · (b) hunt the reporter's repo until the defect reproduces · (c) drop the halves from scope.

## .taken
(a). each clamp is proven to bite by a temporary reintroduction of the defect (revert → red, restore → green), per `rule.require.clamp-edge-cases`. the yield and the pr body say plainly which halves had no defect to fix.

## .rework
clean — a test file; no contract moves.

## .confidence — 85%
the reporter's repo is anonymized and not findable (searched `ahbode/*` for the hand-patch shapes; svc-proknow has no generated daos). an older or forked generator could have emitted these shapes; none of this repo's history did.

## .where
`1.vision.yield.md` → patch 1, patch 3.
