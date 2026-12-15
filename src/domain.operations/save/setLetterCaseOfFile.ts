import chalk from 'chalk';

import { getNormalizedPath } from '@/src/utils/filepaths/getNormalizedPath';

import { readdir, rename } from 'node:fs/promises';
import { basename, dirname } from 'node:path';
import { asPathWithoutSlashPrefix } from './asPathWithoutSlashPrefix';
import { getOneLetterCaseVariantName } from './getOneLetterCaseVariantName';

/**
 * .what = renames a file whose name differs from the one about to be written only by letter case
 * .why  = a hand rename once left `Locomotive.ts` where the generator writes `locomotive.ts`; on a
 *         case-insensitive fs the write lands in the old name, and the index imports the new one,
 *         which fails TS1149; on linux two files declare one module, and the old one rots; one
 *         name on every fs is the cure
 * .note = a rename, never a delete: the file is a generated artifact, so its content is rewritten
 *         at once, and a rename is the one move that never mints a second file
 * .note = idempotent: a dir with no variant changes naught
 * .note = one variant per run, the first by name, so which variant converges never depends on the
 *         order the fs lists the dir
 */
export const setLetterCaseOfFile = async (input: {
  rootDir: string;
  relativeFilePath: string;
}): Promise<void> => {
  const absoluteFilePath = getNormalizedPath(
    `${input.rootDir}/${input.relativeFilePath}`,
  );
  const dir = dirname(absoluteFilePath);
  const canonicalName = basename(absoluteFilePath);

  // find a neighbor of the same name in another letter case
  const neighborNames = await readdir(dir).catch((error) => {
    if (error.code === 'ENOENT') return []; // a dir not yet made has no variant
    throw error;
  });
  const variantName = getOneLetterCaseVariantName({
    names: neighborNames,
    canonicalName,
  });
  if (!variantName) return;

  // rename it to the canonical name
  await rename(`${dir}/${variantName}`, absoluteFilePath);
  const relativeDir = asPathWithoutSlashPrefix({
    path: getNormalizedPath(dirname(input.relativeFilePath)),
  });
  console.log(
    `  ${chalk.green('✔')} ${chalk.green(chalk.bold('[RENAMED]'))} ${chalk.bold(
      `${relativeDir}/${variantName} → ${canonicalName}`,
    )}`,
  ); // tslint:disable-line no-console
};
