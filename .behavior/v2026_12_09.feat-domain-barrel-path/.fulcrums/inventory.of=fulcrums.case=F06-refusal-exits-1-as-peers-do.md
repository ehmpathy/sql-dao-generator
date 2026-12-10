# F06 · the new refusal exits 1, as its peer refusals do

- **fork**: (a) throw the extant `UserInputError`, which exits 1 via oclif's default (`handle.js:48`) · (b) give only the new refusal an exit of 2 · (c) fix `UserInputError` for every refusal in this diff
- **taken**: (a). (b) would make one config refusal exit unlike its peers, a surprise. (c) changes the exit code of every refusal, a contract change outside this wish; it is caught as a dream: `dreams/v2026_12_09.fix.user-input-error-exits-2.md`
- **rework**: clean. when the dream lands, this refusal moves to exit 2 with the rest, with no change here
- **confidence**: 90%
- **where**: the barrel check in `readConfig`
