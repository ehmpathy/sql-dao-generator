/**
 * .what = lists the relative module specifiers a file imports, without the `.ts` extension
 * .why  = a relative import is a peer or a neighbor module of the file, so it is the kind a
 *         regen could drop; a package import is none of that
 */
export const getAllRelativeImportSpecifiers = (input: {
  code: string;
}): string[] =>
  Array.from(input.code.matchAll(/from\s+['"](\.\.?\/[^'"]+)['"]/g)).flatMap(
    (found) => (found[1] ? [found[1].replace(/\.ts$/, '')] : []),
  );
