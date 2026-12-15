import type { GeneratorConfig } from '@/src/domain.objects';
import type { GeneratedCodeFile } from '@/src/domain.objects/GeneratedCodeFile';
import { getNormalizedPath } from '@/src/utils/filepaths/getNormalizedPath';

import { saveCode } from './saveCode';

/**
 * .what = writes the dao files, as hydrated by `asDaoCodeFilesHydrated`
 * .why  = hydration is a pure cast that runs before the first write of a run, so this step only
 *         writes
 */
export const saveGeneratedDatabaseAccessObjectCodeFiles = async ({
  config,
  files,
}: {
  config: GeneratorConfig;
  files: GeneratedCodeFile[];
}): Promise<void> => {
  // define the root that the files are relative to
  const relativeRootDirOfDaoFiles = config.generates.daos.to;

  // save the generated files with a for loop, to keep the order of each save, which is the order of the output messages
  for (const file of files) {
    await saveCode({
      rootDir: config.rootDir,
      relativeFilePath: getNormalizedPath(
        `${relativeRootDirOfDaoFiles}/${file.relpath}`,
      ),
      code: file.content,
    });
  }
};
