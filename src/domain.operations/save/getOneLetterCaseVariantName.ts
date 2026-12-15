/**
 * .what = the first name, by sort order, that differs from the canonical name only by letter case
 * .why  = one variant converges per run, and which one never depends on the order the fs lists a dir
 */
export const getOneLetterCaseVariantName = (input: {
  names: string[];
  canonicalName: string;
}): string | undefined =>
  [...input.names]
    .sort()
    .find(
      (name) =>
        name !== input.canonicalName &&
        name.toLowerCase() === input.canonicalName.toLowerCase(),
    );
