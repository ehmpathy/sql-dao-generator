import { introspect } from 'domain-objects-metadata';
import { existsSync, readFileSync, statSync } from 'fs';
import { dirname, join } from 'path';

import { DomainObjectsBarrelMech } from '@/src/domain.objects/constants';
import { UserInputError } from '@/src/domain.operations/UserInputError';

import { getAllNamesOfDomainObjectMetadatas } from './getAllNamesOfDomainObjectMetadatas';

/**
 * .what = the barrel candidates detected when the config sets no `domainObjects` key, in order
 * .why  = `src/domain` first keeps the import byte-identical for every repo whose daos compile;
 *         `src/domain.objects` is the declapract best-practice layout
 */
const BARREL_CANDIDATES = ['src/domain', 'src/domain.objects'];

/**
 * .what = the barrel path a configured key names, with the slashes at its end removed
 * .why  = `src/domain.objects/` would probe `src/domain.objects//index.ts` and carry its slash into
 *         every generated import; one cleanup at the pick keeps both right
 */
const asPathOfBarrelKey = (input: { key: string }): string =>
  input.key.replace(/\/+$/, '');

/**
 * .what = the files that make a path a barrel: `<path>.ts` or `<path>/index.ts`
 * .why  = one source for the check and for the refusal that lists what was tried, so the message
 *         cannot drift from the check
 */
const getAllFilesOfBarrelPath = (input: { path: string }): string[] => [
  `${input.path}.ts`,
  `${input.path}/index.ts`,
];

/**
 * .what = the files tried for a set of paths, as one comma list
 * .why  = both not-found refusals print this list; one operation keeps them from drift
 */
const asFilesTriedList = (input: { paths: string[] }): string =>
  input.paths.flatMap((path) => getAllFilesOfBarrelPath({ path })).join(', ');

/**
 * .what = the first of the files of a path that exists on disk as a file, or null
 * .why  = "found" says a file exists, never that it is a barrel; the export check says the rest.
 *         a dir named like a barrel file is no file, so the check never reads a dir
 */
const getOneFileOfBarrelPath = (input: {
  configDir: string;
  path: string;
}): string | null =>
  getAllFilesOfBarrelPath({ path: input.path }).find((file) => {
    const abs = `${input.configDir}/${file}`;
    return existsSync(abs) && statSync(abs).isFile();
  }) ?? null;

/**
 * .what = the module specifiers a file's source text re-exports from, in order
 * .why  = only a re-export can supply a name to a barrel; an import of a util cannot
 */
const asExportSpecifiersOfSource = (input: { source: string }): string[] =>
  Array.from(
    input.source.matchAll(
      /\bexport\s+(?:type\s+)?(?:\*(?:\s+as\s+\w+)?|\{[^}]*\})\s+from\s+['"]([^'"]+)['"]/g,
    ),
    (match) => match[1] ?? '',
  ).filter((specifier) => specifier !== '');

/**
 * .what = the file a relative specifier points at, from the file that names it, or null
 * .why  = the walk of the re-export chain follows the same files introspect follows
 */
const getOneFileOfRelativeSpecifier = (input: {
  from: string;
  specifier: string;
}): string | null => {
  const base = join(dirname(input.from), input.specifier);
  return (
    [`${base}.ts`, `${base}/index.ts`, base].find(
      (file) => existsSync(file) && statSync(file).isFile(),
    ) ?? null
  );
};

/**
 * .what = whether a package is installed in a dir's node_modules, or in any parent dir's
 * .why  = a monorepo hoists packages to a parent node_modules; the walk up finds them there too
 */
const isPackageInstalledFrom = (input: {
  dir: string;
  name: string;
}): boolean => {
  if (existsSync(join(input.dir, 'node_modules', input.name))) return true;
  const parent = dirname(input.dir);
  if (parent === input.dir) return false;
  return isPackageInstalledFrom({ dir: parent, name: input.name });
};

/**
 * .what = whether a non-relative specifier is a path alias, in place of an installed package
 * .why  = a package under node_modules cannot supply the consumer's own domain objects, so it is
 *         no reason to doubt the export check; an alias reaches project files the check cannot see
 */
const isSpecifierAliased = (input: {
  configDir: string;
  specifier: string;
}): boolean => {
  if (input.specifier.startsWith('.')) return false;
  const segments = input.specifier.split('/');
  const name = input.specifier.startsWith('@')
    ? segments.slice(0, 2).join('/')
    : (segments[0] ?? '');
  return !isPackageInstalledFrom({ dir: input.configDir, name });
};

/**
 * .what = whether any file in the relative re-export chain of a barrel re-exports from an alias
 * .why  = introspect follows relative exports only, so a name that sits behind an alias, at any
 *         depth of the chain, reads as absent; the export check cannot judge it
 */
const isBarrelChainAliased = (input: {
  configDir: string;
  files: string[];
  seen: string[];
}): boolean => {
  const [file, ...rest] = input.files;
  if (file === undefined) return false;
  if (input.seen.includes(file))
    return isBarrelChainAliased({ ...input, files: rest });
  const specifiers = asExportSpecifiersOfSource({
    source: readFileSync(file, 'utf-8'),
  });
  if (
    specifiers.some((specifier) =>
      isSpecifierAliased({ configDir: input.configDir, specifier }),
    )
  )
    return true;
  const next = specifiers
    .filter((specifier) => specifier.startsWith('.'))
    .flatMap((specifier) => {
      const found = getOneFileOfRelativeSpecifier({ from: file, specifier });
      return found ? [found] : [];
    });
  return isBarrelChainAliased({
    configDir: input.configDir,
    files: [...rest, ...next],
    seen: [...input.seen, file],
  });
};

/**
 * .what = the reason a configured key points at no file
 * .why  = an empty key reads as an empty key; a tried-list of `.ts, /index.ts` would be a riddle
 */
const asReasonOfKeyAbsent = (input: { path: string }): string =>
  input.path === ''
    ? 'config.generates.daos.using.domainObjects is empty'
    : `config.generates.daos.using.domainObjects points at no file; tried ${asFilesTriedList({ paths: [input.path] })}`;

/**
 * .what = the refusal reason when a barrel does not export names the daos import
 * .why  = one sentence for the orchestrator to throw, named by what it says
 */
const asReasonOfNamesAbsent = (input: {
  path: string;
  namesAbsent: string[];
}): string =>
  `the domain objects barrel ${input.path} does not export ${input.namesAbsent.join(
    ', ',
  )}, which the generated daos import from it`;

/**
 * .what = a key a dev can paste: a candidate path that exists and is not the one refused
 * .why  = a key that points at no file would refuse again; with no other candidate on disk, a
 *         generic example teaches the shape
 */
const asBarrelKeyExample = (input: {
  configDir: string;
  path: string;
}): string =>
  BARREL_CANDIDATES.find(
    (candidate) =>
      candidate !== input.path &&
      getOneFileOfBarrelPath({ configDir: input.configDir, path: candidate }),
  ) ?? 'src/entities';

/**
 * .what = the fix for a barrel that does not export names, which differs by how it was picked
 * .why  = a configured key is already set, so its fix is the barrel or another key; a detected
 *         barrel teaches the key
 */
const asFixOfNamesAbsent = (input: {
  configDir: string;
  path: string;
  mech: DomainObjectsBarrelMech;
}): string =>
  input.mech === DomainObjectsBarrelMech.EXPLICIT
    ? `export them from ${input.path}, or set generates.daos.using.domainObjects to a barrel that does.`
    : [
        `export them from ${input.path}, or point the generator at the barrel that does.`,
        '',
        '  generates:',
        '    daos:',
        '      using:',
        `        domainObjects: ${asBarrelKeyExample({ configDir: input.configDir, path: input.path })}`,
      ].join('\n');

/**
 * .what = the warn for a barrel whose exports the check cannot verify behind an alias
 * .why  = names the barrel and every absent name, so a dev knows what to verify
 */
const asWarnOfAliasedBarrel = (input: {
  path: string;
  namesAbsent: string[];
}): string =>
  `  🟡 the domain objects barrel ${input.path} reaches modules by an alias, so its exports of ${input.namesAbsent.join(', ')} are unverified; run tsc on the generated daos to verify them`;

/**
 * .what = picks the barrel: the configured key alone, else the first candidate found
 * .why  = the pick is branch logic; a named leaf lets the orchestrator read as a sequence
 * .note = an explicit key wins and never falls back to detection, so a typo cannot silently
 *         import another barrel
 */
const getOneBarrelPicked = (input: {
  configDir: string;
  configured: string | null;
}): { path: string; file: string; mech: DomainObjectsBarrelMech } => {
  // a configured key is the only candidate, and an empty key is a key that points at no file
  if (input.configured !== null) {
    const path = asPathOfBarrelKey({ key: input.configured });
    const file = getOneFileOfBarrelPath({ configDir: input.configDir, path });
    if (!file)
      throw new UserInputError({
        reason: asReasonOfKeyAbsent({ path }),
        potentialSolution: [
          'set it to the dir or file that exports your domain objects, with no .ts and no #export.',
          '',
          '  domainObjects: src/domain.objects',
        ].join('\n'),
      });
    return { path, file, mech: DomainObjectsBarrelMech.EXPLICIT };
  }

  // otherwise detect the first candidate found
  for (const path of BARREL_CANDIDATES) {
    const file = getOneFileOfBarrelPath({ configDir: input.configDir, path });
    if (file) return { path, file, mech: DomainObjectsBarrelMech.IMPLICIT };
  }
  throw new UserInputError({
    reason: `no domain objects barrel was found; tried ${asFilesTriedList({ paths: BARREL_CANDIDATES })}`,
    potentialSolution: [
      'set generates.daos.using.domainObjects to the path your domain objects are exported from, or create a barrel that exports them if there is none.',
      '',
      '  generates:',
      '    daos:',
      '      using:',
      '        domainObjects: src/entities',
    ].join('\n'),
  });
};

/**
 * .what = the domain object names a barrel fails to export, in the order asked
 * .why  = the set difference is decode-friction in the orchestrator; a name says what it yields
 * .note = introspect parses a consumer file and does not throw on a syntax fault or an unread
 *         path: it reaches fewer names, so the caller's refusal names the barrel and the
 *         absent exports. it reaches what the barrel imports, so a barrel that imports a name
 *         and never exports it passes; the exact check needs the typescript checker as a
 *         runtime dependency
 */
const getAllNamesAbsentFromBarrel = (input: {
  configDir: string;
  barrel: { path: string; file: string };
  names: string[];
}): string[] => {
  // introspect follows the barrel's imports and exports, so it names what the barrel reaches
  const metadatas = introspect(`${input.configDir}/${input.barrel.file}`);
  const namesReached = getAllNamesOfDomainObjectMetadatas({ metadatas });
  return input.names.filter((name) => !namesReached.includes(name));
};

/**
 * .what = picks the domain objects barrel the generated daos import from, and checks it
 * .why  = a dao that imports a barrel which is absent, or short a name, fails tsc in every
 *         generated file; this refuses at config read instead, with the fix printed
 */
export const getDomainObjectsBarrel = (input: {
  configDir: string;
  configured: string | null;
  domainObjectNames: string[];
}): { path: string; mech: DomainObjectsBarrelMech } => {
  // pick the barrel
  const picked = getOneBarrelPicked({
    configDir: input.configDir,
    configured: input.configured,
  });

  // check the barrel exports every domain object the daos import
  const namesAbsent = getAllNamesAbsentFromBarrel({
    configDir: input.configDir,
    barrel: picked,
    names: input.domainObjectNames,
  });
  if (!namesAbsent.length) return { path: picked.path, mech: picked.mech };

  // a barrel that names an alias reaches names the check cannot see, so it warns and proceeds
  // .note = a refusal here would turn away a repo whose daos compile; the warn names what to verify
  if (
    isBarrelChainAliased({
      configDir: input.configDir,
      files: [`${input.configDir}/${picked.file}`],
      seen: [],
    })
  ) {
    console.warn(asWarnOfAliasedBarrel({ path: picked.path, namesAbsent })); // tslint:disable-line no-console
    return { path: picked.path, mech: picked.mech };
  }

  // refuse, with a fix that differs from the key already set
  throw new UserInputError({
    reason: asReasonOfNamesAbsent({ path: picked.path, namesAbsent }),
    potentialSolution: asFixOfNamesAbsent({
      configDir: input.configDir,
      path: picked.path,
      mech: picked.mech,
    }),
  });
};
