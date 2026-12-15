import { asSourcePathByName } from './asSourcePathByName';
import { getAllDomainObjectReports } from './getAllDomainObjectReports';
import { getAllSourcesByNameOfReports } from './getAllSourcesByNameOfReports';
import { getAllUniqueNames } from './getAllUniqueNames';

/**
 * .what = finds the file that declares each domain object
 * .why  = a dao imports its domain objects from the files that declare them, so a dobj outside a
 *         consumer's `src/domain` barrel still resolves
 * .note = every name the search paths report is sourced, since a dao imports the objects its unique
 *         key references, and those may be excluded from generation
 * .note = only a generated name is refused when two files declare it, so an ambiguous name that
 *         the config excludes never fails the run
 */
export const getAllSourcePathsByNameOfDomainObjects = (input: {
  searchPaths: string[];
  rootDir: string;
  namesGenerated: string[];
}): Record<string, string> => {
  const reports = getAllDomainObjectReports({ searchPaths: input.searchPaths });
  const sourcesByName = getAllSourcesByNameOfReports({
    names: getAllUniqueNames({
      names: reports.flatMap((report) => [report.name]),
    }),
    reports,
  });
  return asSourcePathByName({
    sourcesByName,
    rootDir: input.rootDir,
    namesGenerated: input.namesGenerated,
  });
};
