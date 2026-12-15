import type { GeneratorConfig } from '@/src/domain.objects';
import type { GeneratedCodeFile } from '@/src/domain.objects/GeneratedCodeFile';
import { getDirOfPath } from '@/src/utils/filepaths/getDirOfPath';

import { saveCode } from './saveCode';
import { setLetterCaseOfFile } from './setLetterCaseOfFile';

/**
 * .what = writes the sql-schema-generator declaration files
 * .why  = [i001] the generator owns the full declaration set of its target dir, so every run writes
 *         every file, the index included; a consumer who wants a different blend names a different
 *         target dir
 * .note = a letter-case variant of a file name converges to the one name before the write, so it
 *         never becomes a second file
 */
export const saveGeneratedSqlSchemaGeneratorCodeFiles = async ({
  config,
  files,
}: {
  config: GeneratorConfig;
  files: GeneratedCodeFile[];
}) => {
  const projectRootDir = config.rootDir;

  // define the root that the files are relative to
  const relativeRootDirOfGeneratorInputFiles = getDirOfPath(
    `${getDirOfPath(config.generates.schema.config.path)}/${
      config.generates.schema.config.content.declarations
    }`,
  );

  // save the generated files; a for loop keeps the order of each save, which is the order of the output messages
  for (const file of files) {
    const relativeFilePath = `${relativeRootDirOfGeneratorInputFiles}/${file.relpath}`;

    // one name per file on every fs, before the write
    await setLetterCaseOfFile({
      rootDir: projectRootDir,
      relativeFilePath,
    });
    await saveCode({
      rootDir: projectRootDir,
      relativeFilePath,
      code: file.content,
    });
  }
};
