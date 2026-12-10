import type { GeneratorConfig } from '@/src/domain.objects';
import { GeneratedCodeFile } from '@/src/domain.objects/GeneratedCodeFile';
import { getNormalizedPath } from '@/src/utils/filepaths/getNormalizedPath';
import { getRelativePath } from '@/src/utils/filepaths/getRelativePath';

import { asDomainObjectsBarrelNotice } from './asDomainObjectsBarrelNotice';
import { saveCode } from './saveCode';

export const saveGeneratedDatabaseAccessObjectCodeFiles = async ({
  config,
  files,
}: {
  config: GeneratorConfig;
  files: GeneratedCodeFile[];
}) => {
  const projectRootDir = config.rootDir;

  // define the root that the files are relative to
  const relativeRootDirOfDaoFiles = config.generates.daos.to;

  // define how to get absolute path of this file
  const getAbsolutePathOfDaoFile = (file: GeneratedCodeFile) =>
    getNormalizedPath(
      `${projectRootDir}/${relativeRootDirOfDaoFiles}/${file.relpath}`,
    );

  // name the barrel the daos import from, and whether it was detected or set
  console.log(
    asDomainObjectsBarrelNotice({
      via: config.generates.daos.using.domainObjectsVia,
      path: config.generates.daos.using.domainObjects,
    }),
  ); // tslint:disable-line no-console

  // replace the placeholder import paths in each of the files
  const filesWithHydratedImportPaths = files.map(
    (file) =>
      new GeneratedCodeFile({
        ...file,
        content: file.content
          .replace(
            '$PATH_TO_DATABASE_CONNECTION',
            // a replacer function on every fill: each path is user-chosen, and a string replacement reads `$&` and `$$` as patterns
            () =>
              getRelativePath({
                from: getAbsolutePathOfDaoFile(file),
                to: getNormalizedPath(
                  `${projectRootDir}/${
                    config.generates.daos.using.DatabaseConnection.split('#')[0]
                  }`,
                ).replace(/\.ts$/, ''),
              }),
          )
          .replace('$PATH_TO_DOMAIN_OBJECT', () =>
            getRelativePath({
              from: getAbsolutePathOfDaoFile(file),
              to: getNormalizedPath(
                `${projectRootDir}/${config.generates.daos.using.domainObjects}`,
              ),
            }).replace(/\.ts$/, ''),
          )
          .replace('$PATH_TO_GENERATED_SQL_TYPES', () =>
            getRelativePath({
              from: getAbsolutePathOfDaoFile(file),
              to: getNormalizedPath(
                `${projectRootDir}/${config.generates.code.config.content.generates.types}`,
              ).replace(/\.ts$/, ''),
            }),
          )
          .replace('$PATH_TO_GENERATED_SQL_QUERY_FUNCTIONS', () =>
            getRelativePath({
              from: getAbsolutePathOfDaoFile(file),
              to: getNormalizedPath(
                `${projectRootDir}/${config.generates.code.config.content.generates.queryFunctions}`,
              ).replace(/\.ts$/, ''),
            }),
          ),
      }),
  );

  // save the generated files (using a for loop to preserve order of when each file is saved -> output message display order)
  for (const file of filesWithHydratedImportPaths) {
    await saveCode({
      rootDir: projectRootDir,
      relativeFilePath: getNormalizedPath(
        `${relativeRootDirOfDaoFiles}/${file.relpath}`,
      ),
      code: file.content,
    });
  }
};
