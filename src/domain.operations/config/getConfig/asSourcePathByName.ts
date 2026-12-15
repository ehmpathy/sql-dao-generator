import { ConstraintError } from 'helpful-errors';

import { relative } from 'node:path';

/**
 * .what = casts the sources of each name into one source path per name
 * .why  = a name that two files declare has an ambiguous dao import, so a generated name fails
 *         here, before any file is written
 * .note = a name that is not generated is still sourced when one file declares it, since a dao
 *         imports the objects its unique key references; when two files declare it, it is left
 *         out, and the import step refuses it by name if a dao needs it
 */
export const asSourcePathByName = (input: {
  sourcesByName: { name: string; paths: string[] }[];
  rootDir: string;
  namesGenerated: string[];
}): Record<string, string> => {
  // refuse a generated name that two files declare
  const ambiguous = input.sourcesByName.find(
    (source) =>
      source.paths.length > 1 && input.namesGenerated.includes(source.name),
  );
  if (ambiguous)
    throw new ConstraintError(
      `domain object '${ambiguous.name}' is declared in two files, so its dao import is ambiguous. fix: rename one, or narrow \`for.objects.search\` in codegen.sql.dao.yml so it finds one.`,
      {
        name: ambiguous.name,
        files: ambiguous.paths
          .flatMap((path) => [relative(input.rootDir, path)])
          .sort(),
      },
    );

  // otherwise, each name with one file has that file
  return Object.fromEntries(
    input.sourcesByName.flatMap((source) =>
      source.paths.length === 1
        ? source.paths.flatMap((path) => [[source.name, path]])
        : [],
    ),
  );
};
