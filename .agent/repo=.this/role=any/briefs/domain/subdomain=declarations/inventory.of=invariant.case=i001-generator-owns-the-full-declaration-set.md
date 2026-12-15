# i001 — the generator owns the full declaration set

## .statement

for one target dir, the generator writes the full declaration set: one declaration per domain object it is asked to generate, and one index that lists every one of them. the set has one owner, the generator, and one home, the target dir. no part of the set is left for a consumer to curate.

a consumer who wants a different blend, or a different home, names a different target dir to generate into. the generator never splits one target into a generated part and a hand-kept part.

## .baseline

a surf school declares `Surfer`, `Instructor` and `SurfLesson`. a run writes a declaration for each, and an index that lists all three. a second run writes the same three declarations and the same index.

## .boundary cases

- a domain object is removed (`Instructor`): the next run writes an index that lists the two that remain. no stale entry stays.
- a domain object is added (`Board`): the next run writes an index that lists all four.
- a hand-written line sits in the index: the next run rewrites the index. the line is gone. a consumer who needs it names a different target dir and composes there.
- an index file under a letter-case variant of its name (`Index.ts`): the run converges it to the one name and writes the full set.

## .not covered

- what a consumer does with the declarations after the run: that is theirs.
- the content of one declaration: other entries own it.
