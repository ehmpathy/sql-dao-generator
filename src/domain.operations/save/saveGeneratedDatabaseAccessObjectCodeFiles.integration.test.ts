import { readFileSync } from 'fs';
import { join } from 'path';
import { genTempDir, given, then, useThen, when } from 'test-fns';

import {
  DatabaseLanguage,
  DomainObjectsBarrelVia,
} from '@/src/domain.objects/constants';
import { GeneratedCodeFile } from '@/src/domain.objects/GeneratedCodeFile';
import type { GeneratorConfig } from '@/src/domain.objects/GeneratorConfig';

import { saveGeneratedDatabaseAccessObjectCodeFiles } from './saveGeneratedDatabaseAccessObjectCodeFiles';

const genConfigAt = (input: {
  rootDir: string;
  domainObjects: string;
  domainObjectsVia: DomainObjectsBarrelVia;
}): GeneratorConfig => ({
  rootDir: input.rootDir,
  language: DatabaseLanguage.POSTGRES,
  dialect: '10.7',
  for: { objects: [] },
  generates: {
    daos: {
      to: 'src/access/daos',
      using: {
        log: 'src/util/log#log',
        DatabaseConnection: 'src/util/db#DatabaseConnection',
        domainObjects: input.domainObjects,
        domainObjectsVia: input.domainObjectsVia,
      },
    },
    schema: {
      config: {
        path: 'x',
        content: { declarations: '', generates: { sql: { to: 'x' } } },
      },
    },
    control: { config: { path: 'x', content: { definitions: [] } } },
    code: {
      config: {
        path: 'x',
        content: {
          resources: [],
          queries: [],
          generates: { types: 'src/dao/types', queryFunctions: 'src/dao/fns' },
        },
      },
    },
  },
});

const FILE_DAO = new GeneratedCodeFile({
  relpath: 'invoiceDao/findById.ts',
  content: `import { Invoice } from '$PATH_TO_DOMAIN_OBJECT';\n`,
});

/**
 * .what = saves the dao file for src/domain.objects and returns the stdout lines it wrote
 * .why  = both output cases need the lines; the spy is released in a finally, so a throw from the
 *         save never leaves console.log spied for the next test
 * .note = a spy that calls through, never a mock: the real line is written and read
 */
const getLinesOfSave = async (input: {
  rootDir: string;
  via: DomainObjectsBarrelVia;
}): Promise<string[]> => {
  const spy = jest.spyOn(console, 'log');
  const before = spy.mock.calls.length;
  try {
    await saveGeneratedDatabaseAccessObjectCodeFiles({
      config: genConfigAt({
        rootDir: input.rootDir,
        domainObjects: 'src/domain.objects',
        domainObjectsVia: input.via,
      }),
      files: [FILE_DAO],
    });
    return Array.from(spy.mock.calls.slice(before), (call) =>
      // chalk writes color by environment; a snapshot of the contract shows the words, never the color
      // biome-ignore lint/suspicious/noControlCharactersInRegex: an ansi escape IS a control char
      String(call[0]).replace(/\u001B\[[0-9;]*m/g, ''),
    );
  } finally {
    spy.mockRestore();
  }
};

describe('saveGeneratedDatabaseAccessObjectCodeFiles', () => {
  given(
    '[case1] a repo whose domain objects sit behind src/domain.objects',
    () => {
      // .why = issue #54: the import was hardcoded to src/domain, so this repo's daos failed tsc
      const rootDir = genTempDir({ slug: 'save-daos-domain-objects' });

      when('[t0] the daos are saved with that barrel picked', () => {
        useThen('the files are written', async () => {
          await saveGeneratedDatabaseAccessObjectCodeFiles({
            config: genConfigAt({
              rootDir,
              domainObjects: 'src/domain.objects',
              domainObjectsVia: DomainObjectsBarrelVia.DETECTED,
            }),
            files: [FILE_DAO],
          });
        });

        then('the dao imports the picked barrel, not src/domain', () => {
          const code = readFileSync(
            join(rootDir, 'src/access/daos/invoiceDao/findById.ts'),
            'utf-8',
          );
          expect(code).toContain(
            `import { Invoice } from '../../../domain.objects';`,
          );
          expect(code).not.toContain(`'../../../domain'`);
        });
      });

      when('[t1] the run names the barrel it picked', () => {
        // .why = a dev sees which barrel was picked, and how
        // .note = a spy that calls through, never a mock: the real line is written and read
        const lines = useThen(
          'the files are written and the output read',
          async () => ({
            text: await getLinesOfSave({
              rootDir,
              via: DomainObjectsBarrelVia.DETECTED,
            }),
          }),
        );

        then('one line tags the barrel as detected, ahead of the files', () => {
          expect(lines.text[0]).toMatch(
            /\[DETECTED\].*src\/domain\.objects.*, the domain objects barrel/,
          );
          expect(lines.text[1]).toMatch(/\[GENERATED\]/);
        });

        then('the output matches snapshot', () => {
          expect(lines.text).toMatchSnapshot();
        });
      });

      when('[t2] the key named the barrel', () => {
        const lines = useThen(
          'the files are written and the output read',
          async () => ({
            text: await getLinesOfSave({
              rootDir,
              via: DomainObjectsBarrelVia.CONFIGURED,
            }),
          }),
        );

        then('the line tags the barrel as configured', () => {
          expect(lines.text[0]).toMatch(
            /\[CONFIGURED\].*src\/domain\.objects.*, the domain objects barrel/,
          );
        });

        then('the output matches snapshot', () => {
          expect(lines.text).toMatchSnapshot();
        });
      });
    },
  );

  given('[case2] a repo whose domain objects sit behind src/domain', () => {
    // .why = back-compat: the import a compiled consumer has stays byte-identical
    const rootDir = genTempDir({ slug: 'save-daos-domain' });

    when('[t0] the daos are saved with src/domain picked', () => {
      useThen('the files are written', async () => {
        await saveGeneratedDatabaseAccessObjectCodeFiles({
          config: genConfigAt({
            rootDir,
            domainObjects: 'src/domain',
            domainObjectsVia: DomainObjectsBarrelVia.DETECTED,
          }),
          files: [FILE_DAO],
        });
      });

      then('the dao imports src/domain, as before', () => {
        const code = readFileSync(
          join(rootDir, 'src/access/daos/invoiceDao/findById.ts'),
          'utf-8',
        );
        expect(code).toContain(`import { Invoice } from '../../../domain';`);
      });
    });
  });

  given('[case3] a barrel path that contains a replacement pattern', () => {
    // .why = the path is user-chosen, and `$&` in a string replacement would splice the match into it
    const rootDir = genTempDir({ slug: 'save-daos-dollar' });

    when('[t0] the daos are saved with src/$&shared picked', () => {
      useThen('the files are written', async () => {
        await saveGeneratedDatabaseAccessObjectCodeFiles({
          config: genConfigAt({
            rootDir,
            domainObjects: 'src/$&shared',
            domainObjectsVia: DomainObjectsBarrelVia.CONFIGURED,
          }),
          files: [FILE_DAO],
        });
      });

      then('the dao imports the path as written', () => {
        const code = readFileSync(
          join(rootDir, 'src/access/daos/invoiceDao/findById.ts'),
          'utf-8',
        );
        expect(code).toContain(`import { Invoice } from '../../../$&shared';`);
      });
    });
  });

  given(
    '[case4] a database connection path that contains a replacement pattern',
    () => {
      // .why = every config-driven fill is user-chosen; each must be written as typed, like the barrel path
      const rootDir = genTempDir({ slug: 'save-daos-dollar-connection' });

      when('[t0] the daos are saved with src/$&util/db picked', () => {
        useThen('the files are written', async () => {
          const config = genConfigAt({
            rootDir,
            domainObjects: 'src/domain',
            domainObjectsVia: DomainObjectsBarrelVia.DETECTED,
          });
          await saveGeneratedDatabaseAccessObjectCodeFiles({
            config: {
              ...config,
              generates: {
                ...config.generates,
                daos: {
                  ...config.generates.daos,
                  using: {
                    ...config.generates.daos.using,
                    DatabaseConnection: 'src/$&util/db#DatabaseConnection',
                  },
                },
              },
            },
            files: [
              new GeneratedCodeFile({
                relpath: 'invoiceDao/findById.ts',
                content: `import { DatabaseConnection } from '$PATH_TO_DATABASE_CONNECTION';\n`,
              }),
            ],
          });
        });

        then('the dao imports the path as written', () => {
          const code = readFileSync(
            join(rootDir, 'src/access/daos/invoiceDao/findById.ts'),
            'utf-8',
          );
          expect(code).toContain(
            `import { DatabaseConnection } from '../../../$&util/db';`,
          );
        });
      });
    },
  );
});
