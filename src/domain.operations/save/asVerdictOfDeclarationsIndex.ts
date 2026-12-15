import { ConstraintError } from 'helpful-errors';

import {
  DECLARATIONS_INDEX_CURATED_MARKER,
  DECLARATIONS_INDEX_GENERATED_MODULE,
  DECLARATIONS_INDEX_HEADER_FIRST_LINE,
} from '@/src/domain.operations/sqlSchemaGenerator/constants';

import { getAllRelativeImportSpecifiers } from './getAllRelativeImportSpecifiers';
import { getOneFirstLineOfContent } from './getOneFirstLineOfContent';

/**
 * .what = decides whether a run writes the declarations `index.ts`, or leaves it be
 * .why  = every run rewrites the index; a consumer with a hand-written schema beside the generated
 *         ones curates it by hand, and a rewrite would drop that schema from the next plan
 * .note = `write` for a file that is absent, or purely generated; `keep` for a file whose first
 *         line is the marker; a throw for an unmarked file that imports what no dobj generates,
 *         since a silent rewrite would drop it
 */
export const asVerdictOfDeclarationsIndex = (input: {
  relpath: string;
  current: string | null;
  generatedModuleNames: string[];
}): 'write' | 'keep' => {
  // an absent index is written
  if (input.current === null) return 'write';

  // a marked index is the consumer's own, so it is kept
  const firstLine = getOneFirstLineOfContent({ content: input.current });
  if (firstLine === DECLARATIONS_INDEX_CURATED_MARKER) return 'keep';

  // an index that still opens with the generated header is generated: the header says it is rewritten
  // each run, and says how to opt out; a dobj removed since leaves a stale import, which a rewrite drops
  if (firstLine === DECLARATIONS_INDEX_HEADER_FIRST_LINE) return 'write';

  // an unmarked index that imports what no dobj generates would lose it on a rewrite
  const generatedModules = new Set([
    ...input.generatedModuleNames.flatMap((name) => [`./${name}`]),
    DECLARATIONS_INDEX_GENERATED_MODULE.replace(/\.ts$/, ''),
  ]);
  const importsForeign = getAllRelativeImportSpecifiers({
    code: input.current,
  }).filter((specifier) => !generatedModules.has(specifier));
  const importForeign = importsForeign[0];
  if (importForeign)
    throw new ConstraintError(
      `${input.relpath} imports '${importForeign}', which no domain object generates, and a regen would drop it. fix: put \`${DECLARATIONS_INDEX_CURATED_MARKER}\` on the first line of index.ts, then compose from '${DECLARATIONS_INDEX_GENERATED_MODULE}'. if its domain object was removed, delete that import and its \`generateSqlSchemasFor\` entry instead. import your own modules with their \`.ts\` extension, as the loader needs it.`,
      { path: input.relpath, importsForeign },
    );

  // otherwise it is purely generated, and a rewrite loses naught
  return 'write';
};
