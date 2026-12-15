import { readFileAsync } from '@/src/utils/fileio/readFileAsync';
import { getNormalizedPath } from '@/src/utils/filepaths/getNormalizedPath';

import { readdir } from 'node:fs/promises';
import { basename, dirname } from 'node:path';
import { getOneLetterCaseVariantName } from './getOneLetterCaseVariantName';

/**
 * .what = reads the content of the declarations index a run is about to write, or null if absent
 * .why  = a curated index kept under a letter-case variant (`Index.ts`) is the consumer's own file;
 *         the case convergence that follows would rename it to `index.ts` and write over it, so the
 *         verdict must read the file the convergence would rename, never a name that reads as absent
 * .note = the canonical name wins when both exist, as the write lands there
 * .note = answers the path of the file it read too, so a message names the file that is on disk
 */
export const getOneContentOfDeclarationsIndex = async (input: {
  rootDir: string;
  indexRelativePath: string;
}): Promise<{ content: string; relativePath: string } | null> => {
  const absoluteFilePath = getNormalizedPath(
    `${input.rootDir}/${input.indexRelativePath}`,
  );

  // the canonical name, when it exists
  const contentCanonical = await readFileAsync({
    filePath: absoluteFilePath,
  }).catch((error) => {
    if (error.code === 'ENOENT') return null; // an absent file reads as null
    throw error;
  });
  if (contentCanonical !== null)
    return {
      content: contentCanonical,
      relativePath: input.indexRelativePath,
    };

  // else the letter-case variant that the convergence would rename
  const dir = dirname(absoluteFilePath);
  const neighborNames = await readdir(dir).catch((error) => {
    if (error.code === 'ENOENT') return []; // a dir not yet made has no variant
    throw error;
  });
  const variantName = getOneLetterCaseVariantName({
    names: neighborNames,
    canonicalName: basename(absoluteFilePath),
  });
  if (!variantName) return null;
  return {
    content: await readFileAsync({ filePath: `${dir}/${variantName}` }),
    relativePath: `${dirname(input.indexRelativePath)}/${variantName}`,
  };
};
