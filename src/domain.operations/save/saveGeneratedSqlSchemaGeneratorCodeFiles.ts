import chalk from 'chalk';

import type { GeneratorConfig } from '@/src/domain.objects';
import type { GeneratedCodeFile } from '@/src/domain.objects/GeneratedCodeFile';
import { DECLARATIONS_INDEX_RELPATH } from '@/src/domain.operations/sqlSchemaGenerator/constants';
import { getDirOfPath } from '@/src/utils/filepaths/getDirOfPath';
import { getNormalizedPath } from '@/src/utils/filepaths/getNormalizedPath';

import { asPathWithoutSlashPrefix } from './asPathWithoutSlashPrefix';
import { asVerdictOfDeclarationsIndex } from './asVerdictOfDeclarationsIndex';
import { getAllDeclarationModuleNames } from './getAllDeclarationModuleNames';
import { getOneContentOfDeclarationsIndex } from './getOneContentOfDeclarationsIndex';
import { saveCode } from './saveCode';
import { setLetterCaseOfFile } from './setLetterCaseOfFile';

/**
 * .what = writes the sql-schema-generator declaration files, and keeps a curated `index.ts`
 * .why  = every run writes the declarations; a consumer with a hand-written schema beside the
 *         generated ones must not lose it, and a case variant of a file name must not become a
 *         second file
 * .note = decides the fate of `index.ts` before any write, so a refusal of the index leaves the tree
 *         as found; the verdict reads the letter-case variant too, so a curated `Index.ts` is kept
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

  // decide the fate of the declarations index BEFORE any write, so a refusal leaves the tree as found
  const indexRelativePath = asPathWithoutSlashPrefix({
    path: getNormalizedPath(
      `${relativeRootDirOfGeneratorInputFiles}/${DECLARATIONS_INDEX_RELPATH}`,
    ),
  });
  const indexFound = await getOneContentOfDeclarationsIndex({
    rootDir: projectRootDir,
    indexRelativePath,
  });
  const indexVerdict = asVerdictOfDeclarationsIndex({
    relpath: indexRelativePath,
    current: indexFound?.content ?? null,
    generatedModuleNames: getAllDeclarationModuleNames({ files }),
  });

  // save the generated files; a for loop keeps the order of each save, which is the order of the output messages
  for (const file of files) {
    const relativeFilePath = `${relativeRootDirOfGeneratorInputFiles}/${file.relpath}`;

    // keep the curated index, and say so
    if (
      file.relpath === DECLARATIONS_INDEX_RELPATH &&
      indexVerdict === 'keep'
    ) {
      console.log(
        `  ${chalk.green('✔')} ${chalk.green(chalk.bold('[KEPT]'))} ${chalk.bold(
          indexFound?.relativePath ?? indexRelativePath,
        )}, since its first line is the curated marker`,
      ); // tslint:disable-line no-console
      continue;
    }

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
