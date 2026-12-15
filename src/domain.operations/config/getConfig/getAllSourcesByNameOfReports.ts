import { readFileSync } from 'node:fs';
import { isNameDeclaredInContent } from './isNameDeclaredInContent';

/**
 * .what = narrows each name to the files that declare it
 * .why  = a barrel that only re-exports a name drops out, so it is no second source; a name that no
 *         file declares falls back to every file that reports it
 */
export const getAllSourcesByNameOfReports = (input: {
  names: string[];
  reports: { name: string; path: string }[];
}): { name: string; paths: string[] }[] =>
  input.names.flatMap((name) => {
    const candidates = input.reports.filter((report) => report.name === name);
    const declared = candidates.filter((candidate) =>
      isNameDeclaredInContent({
        name,
        content: readFileSync(candidate.path, 'utf8'),
      }),
    );
    const sources = declared.length ? declared : candidates;
    return [{ name, paths: sources.flatMap((source) => [source.path]) }];
  });
