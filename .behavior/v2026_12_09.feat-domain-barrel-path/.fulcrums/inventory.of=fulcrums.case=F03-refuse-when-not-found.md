# F03 · an unfound barrel refuses at generate time

- **fork**: (a) refuse at config read with a `UserInputError`, as the extant config checks do · (b) warn, write anyway · (c) write anyway, silent, as today
- **taken**: (a). an unfound barrel means every dao it writes fails tsc. a refusal turns that late, distant failure into one message that names the key
- **break risk**: only a repo whose generated daos already fail tsc. no correct consumer changes behavior
- **rework**: clean. a downgrade from throw to warn is one line
- **confidence**: 90%
- **where**: `readConfig`, beside the extant `UserInputError` checks
