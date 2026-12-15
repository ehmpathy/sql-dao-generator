import type { GeneratorConfig } from '@/src/domain.objects';
import { GeneratedCodeFile } from '@/src/domain.objects/GeneratedCodeFile';
import { getNormalizedPath } from '@/src/utils/filepaths/getNormalizedPath';
import { getRelativePath } from '@/src/utils/filepaths/getRelativePath';

import { asCodeWithDomainObjectImportsHydrated } from './asCodeWithDomainObjectImportsHydrated';

/**
 * .what = replaces the placeholder import paths in each dao file with the paths of this project
 * .why  = a dao file names its imports by placeholder, since only the config knows where the
 *         files sit; the cast is pure, so a refusal (a dobj that no one file declares) fires
 *         before the first write of a run, and a refused run leaves the tree as found
 */
export const asDaoCodeFilesHydrated = (input: {
  config: GeneratorConfig;
  files: GeneratedCodeFile[];
}): GeneratedCodeFile[] => {
  const projectRootDir = input.config.rootDir;
  const relativeRootDirOfDaoFiles = input.config.generates.daos.to;

  // define how to get absolute path of this file
  const getAbsolutePathOfDaoFile = (file: GeneratedCodeFile): string =>
    getNormalizedPath(
      `${projectRootDir}/${relativeRootDirOfDaoFiles}/${file.relpath}`,
    );

  // replace the placeholder import paths in each of the files
  return input.files.map(
    (file) =>
      new GeneratedCodeFile({
        ...file,
        content: asCodeWithDomainObjectImportsHydrated({
          code: file.content,
          fromFilePath: getAbsolutePathOfDaoFile(file),
          sourcePathByName: input.config.for.sourcePathByName,
        })
          .replace(
            '$PATH_TO_DATABASE_CONNECTION',
            getRelativePath({
              from: getAbsolutePathOfDaoFile(file),
              to: getNormalizedPath(
                `${projectRootDir}/${
                  input.config.generates.daos.using.DatabaseConnection.split(
                    '#',
                  )[0]
                }`,
              ).replace(/\.ts$/, ''),
            }),
          )
          .replace(
            '$PATH_TO_GENERATED_SQL_TYPES',
            getRelativePath({
              from: getAbsolutePathOfDaoFile(file),
              to: getNormalizedPath(
                `${projectRootDir}/${input.config.generates.code.config.content.generates.types}`,
              ).replace(/\.ts$/, ''),
            }),
          )
          .replace(
            '$PATH_TO_GENERATED_SQL_QUERY_FUNCTIONS',
            getRelativePath({
              from: getAbsolutePathOfDaoFile(file),
              to: getNormalizedPath(
                `${projectRootDir}/${input.config.generates.code.config.content.generates.queryFunctions}`,
              ).replace(/\.ts$/, ''),
            }),
          ),
      }),
  );
};
