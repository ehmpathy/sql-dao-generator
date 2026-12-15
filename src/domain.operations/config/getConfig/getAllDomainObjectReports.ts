import { introspect } from 'domain-objects-metadata';

/**
 * .what = lists every domain object name that each search file reports, with the file it came from
 * .why  = the combined introspection reports a name and not the file it came from, so each file is
 *         introspected on its own
 */
export const getAllDomainObjectReports = (input: {
  searchPaths: string[];
}): { name: string; path: string }[] =>
  input.searchPaths.flatMap((searchPath) =>
    introspect([searchPath]).flatMap((metadata) => [
      { name: metadata.name, path: searchPath },
    ]),
  );
