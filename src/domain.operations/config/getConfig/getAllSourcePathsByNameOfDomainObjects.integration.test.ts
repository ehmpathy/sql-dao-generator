import { ConstraintError } from 'helpful-errors';
import { genTempDir, getError, given, then, when } from 'test-fns';

import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { getAllSourcePathsByNameOfDomainObjects } from './getAllSourcePathsByNameOfDomainObjects';

/**
 * .what = the source of one domain entity, as a consumer declares it
 * .why  = introspection reads real typescript, so the fixture is real typescript
 */
const asEntitySource = (input: { name: string }): string =>
  `
import { DomainEntity } from 'domain-objects';

export interface ${input.name} {
  uuid?: string;
  serial: string;
}
export class ${input.name}
  extends DomainEntity<${input.name}>
  implements ${input.name}
{
  public static unique = ['serial'] as const;
  public static updatable = [] as const;
}
`.trim();

const writeFileAt = (input: {
  dir: string;
  relpath: string;
  content: string;
}): string => {
  const path = join(input.dir, input.relpath);
  mkdirSync(join(path, '..'), { recursive: true });
  writeFileSync(path, input.content);
  return path;
};

describe('getAllSourcePathsByNameOfDomainObjects', () => {
  given('[case1] dobjs in two dirs, and a barrel that re-exports one', () => {
    // .why = a dobj outside the `src/domain` barrel must find its own file, and a barrel that
    //        re-exports a dobj is no second declaration of it
    const dir = genTempDir({ slug: 'dobj-sources-happy' });
    const locomotivePath = writeFileAt({
      dir,
      relpath: 'src/domain.objects/Locomotive.ts',
      content: asEntitySource({ name: 'Locomotive' }),
    });
    const licensePath = writeFileAt({
      dir,
      relpath: 'src/access/svcs/svcStateBoard.ts',
      content: asEntitySource({ name: 'StateLicenseRecord' }),
    });
    const barrelPath = writeFileAt({
      dir,
      relpath: 'src/domain.objects/index.ts',
      content: "export * from './Locomotive';",
    });

    when('[t0] the sources are found', () => {
      const sourcePathByName = getAllSourcePathsByNameOfDomainObjects({
        searchPaths: [locomotivePath, licensePath, barrelPath],
        rootDir: dir,
        namesGenerated: ['Locomotive', 'StateLicenseRecord'],
      });

      then('each dobj is sourced to the file that declares it', () => {
        expect(sourcePathByName).toEqual({
          Locomotive: locomotivePath,
          StateLicenseRecord: licensePath,
        });
      });
    });
  });

  given('[case2] one dobj name declared in two files', () => {
    const dir = genTempDir({ slug: 'dobj-sources-ambiguous' });
    const boardPath = writeFileAt({
      dir,
      relpath: 'src/access/svcs/svcStateBoard.ts',
      content: asEntitySource({ name: 'StateLicenseRecord' }),
    });
    const domainPath = writeFileAt({
      dir,
      relpath: 'src/domain.objects/StateLicenseRecord.ts',
      content: asEntitySource({ name: 'StateLicenseRecord' }),
    });

    when('[t0] the sources are found', () => {
      const error = getError(() =>
        getAllSourcePathsByNameOfDomainObjects({
          searchPaths: [boardPath, domainPath],
          rootDir: dir,
          namesGenerated: ['StateLicenseRecord'],
        }),
      );

      then('it throws a ConstraintError that names the fix', () => {
        expect(error).toBeInstanceOf(ConstraintError);
        expect(error.message).toContain(
          "domain object 'StateLicenseRecord' is declared in two files",
        );
        expect(error.message).toContain('fix: rename one');
        expect(error.message).toContain('for.objects.search');
        expect(error.message).toMatchSnapshot();
      });

      then('it names both files, relative to the config dir', () => {
        expect(error).toMatchObject({
          metadata: {
            name: 'StateLicenseRecord',
            files: [
              'src/access/svcs/svcStateBoard.ts',
              'src/domain.objects/StateLicenseRecord.ts',
            ],
          },
        });
      });
    });
  });

  given(
    '[case3] an ambiguous name that the config excludes from generation',
    () => {
      const dir = genTempDir({ slug: 'dobj-sources-excluded' });
      const boardPath = writeFileAt({
        dir,
        relpath: 'src/access/svcs/svcStateBoard.ts',
        content: asEntitySource({ name: 'StateLicenseRecord' }),
      });
      const domainPath = writeFileAt({
        dir,
        relpath: 'src/domain.objects/StateLicenseRecord.ts',
        content: asEntitySource({ name: 'StateLicenseRecord' }),
      });
      const locomotivePath = writeFileAt({
        dir,
        relpath: 'src/domain.objects/Locomotive.ts',
        content: asEntitySource({ name: 'Locomotive' }),
      });

      when('[t0] only the generated names are sourced', () => {
        const sourcePathByName = getAllSourcePathsByNameOfDomainObjects({
          searchPaths: [boardPath, domainPath, locomotivePath],
          rootDir: dir,
          namesGenerated: ['Locomotive'],
        });

        then('the excluded ambiguous name does not fail the run', () => {
          expect(sourcePathByName).toEqual({ Locomotive: locomotivePath });
        });
      });
    },
  );

  given('[case4] a dobj that the config excludes, which a dao imports', () => {
    // .why = a dao imports the objects its unique key references, and the config may exclude
    //        them from generation; they must still be sourced from the file that declares them
    const dir = genTempDir({ slug: 'dobj-sources-referenced' });
    const locomotivePath = writeFileAt({
      dir,
      relpath: 'src/domain.objects/Locomotive.ts',
      content: asEntitySource({ name: 'Locomotive' }),
    });
    const quotePath = writeFileAt({
      dir,
      relpath: 'src/access/svcs/svcQuote.ts',
      content: asEntitySource({ name: 'QuoteLine' }),
    });

    when('[t0] only one name is generated', () => {
      const sourcePathByName = getAllSourcePathsByNameOfDomainObjects({
        searchPaths: [locomotivePath, quotePath],
        rootDir: dir,
        namesGenerated: ['Locomotive'],
      });

      then('the name that is not generated is sourced too', () => {
        expect(sourcePathByName).toEqual({
          Locomotive: locomotivePath,
          QuoteLine: quotePath,
        });
      });
    });
  });
});
