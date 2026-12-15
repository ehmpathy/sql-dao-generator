import { MalfunctionError } from 'helpful-errors';

import { asDomainObjectImportLines } from './asDomainObjectImportLines';

const DOMAIN_OBJECT_IMPORT_PLACEHOLDER = '$PATH_TO_DOMAIN_OBJECT';
const DOMAIN_OBJECT_IMPORT_PATTERN =
  /import \{ ([^}]+) \} from '\$PATH_TO_DOMAIN_OBJECT';?/g;

/**
 * .what = rewrites the domain object placeholder import of a generated file into real imports,
 *         one line per file that declares a name it imports
 * .why  = a domain object is imported from the file that declares it, so a dobj outside a
 *         consumer's `src/domain` barrel resolves
 */
export const asCodeWithDomainObjectImportsHydrated = (input: {
  code: string;
  fromFilePath: string;
  sourcePathByName: Record<string, string>;
}): string => {
  const codeHydrated = input.code.replace(
    DOMAIN_OBJECT_IMPORT_PATTERN,
    (_match, namesCsv: string) =>
      asDomainObjectImportLines({
        namesCsv,
        fromFilePath: input.fromFilePath,
        sourcePathByName: input.sourcePathByName,
      }),
  );

  // a placeholder the pattern did not match would ship as an import that never resolves, so refuse it
  if (codeHydrated.includes(DOMAIN_OBJECT_IMPORT_PLACEHOLDER))
    throw new MalfunctionError(
      'a generated dao still carries the domain object import placeholder after hydration; its import has a shape the pattern does not match. this is a bug in sql-dao-generator. fix: upgrade it, or report it with the file named here.',
      { fromFilePath: input.fromFilePath },
    );

  return codeHydrated;
};
