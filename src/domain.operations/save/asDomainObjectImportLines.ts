import { ConstraintError } from 'helpful-errors';

import { getNormalizedPath } from '@/src/utils/filepaths/getNormalizedPath';
import { getRelativePath } from '@/src/utils/filepaths/getRelativePath';

/**
 * .what = casts a list of imported domain object names into one import line per declaration file
 * .why  = a domain object is imported from the file that declares it, so each file is imported once,
 *         with every name it declares, in path order
 * .note = a name absent from the lookup fails loud, with the fix; a guess would write an import
 *         that fails type check in the consumer's repo
 */
export const asDomainObjectImportLines = (input: {
  namesCsv: string;
  fromFilePath: string;
  sourcePathByName: Record<string, string>;
}): string => {
  // find the file that declares each name
  const names = input.namesCsv
    .split(',')
    .flatMap((name) => [name.trim()])
    .filter((name) => name.length > 0);
  const declarations = names.flatMap((name) => {
    const sourcePath = input.sourcePathByName[name];
    if (!sourcePath)
      throw new ConstraintError(
        `domain object '${name}' is imported by a generated dao, but no one file in \`for.objects.search\` declares it. fix: add the file that declares '${name}' to \`for.objects.search\` in codegen.sql.dao.yml, or, if two files declare it, narrow the search so it finds one.`,
        { name, importedBy: input.fromFilePath },
      );
    return [{ name, sourcePath }];
  });

  // group the names by the file that declares them, so each file is imported once
  const sourcePaths = [
    ...new Set(declarations.flatMap((declaration) => [declaration.sourcePath])),
  ].sort();
  return sourcePaths
    .flatMap((sourcePath) => {
      const relativePath = getRelativePath({
        from: input.fromFilePath,
        to: getNormalizedPath(sourcePath).replace(/\.ts$/, ''),
      });
      const specifier = relativePath.startsWith('.')
        ? relativePath
        : `./${relativePath}`;
      const namesFromFile = declarations
        .filter((declaration) => declaration.sourcePath === sourcePath)
        .flatMap((declaration) => [declaration.name]);
      return [`import { ${namesFromFile.join(', ')} } from '${specifier}';`];
    })
    .join('\n');
};
