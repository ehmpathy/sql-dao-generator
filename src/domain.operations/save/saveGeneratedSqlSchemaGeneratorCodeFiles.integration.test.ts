import { genTempDir, given, then, useThen, when } from 'test-fns';

import {
  DatabaseLanguage,
  DomainObjectsBarrelVia,
} from '@/src/domain.objects/constants';
import { GeneratedCodeFile } from '@/src/domain.objects/GeneratedCodeFile';
import type { GeneratorConfig } from '@/src/domain.objects/GeneratorConfig';

import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { saveGeneratedSqlSchemaGeneratorCodeFiles } from './saveGeneratedSqlSchemaGeneratorCodeFiles';

const DECLARATIONS_DIR = 'provision/schema/declarations';

const genConfigFor = (input: { rootDir: string }): GeneratorConfig => ({
  rootDir: input.rootDir,
  language: DatabaseLanguage.POSTGRES,
  dialect: 'postgres',
  for: { objects: [] },
  generates: {
    daos: {
      to: 'src/daos',
      using: {
        log: './log',
        DatabaseConnection: './db',
        domainObjects: 'src/domain',
        domainObjectsVia: DomainObjectsBarrelVia.DETECTED,
      },
    },
    schema: {
      config: {
        path: 'codegen.sql.schema.yml',
        content: {
          declarations: `${DECLARATIONS_DIR}/index.ts`,
          generates: { sql: { to: 'provision/schema/sql' } },
        },
      },
    },
    control: {
      config: {
        path: 'provision/schema/control.yml',
        content: { definitions: [] },
      },
    },
    code: {
      config: {
        path: 'codegen.sql.types.yml',
        content: {
          resources: [],
          queries: [],
          generates: { types: './types', queryFunctions: './fns' },
        },
      },
    },
  },
});

/**
 * .what = the files one run writes into the declarations dir, for two dobjs
 * .why  = the same shape the definer returns: `index.ts`, then one file per dobj
 */
const INDEX_CONTENT =
  'export const generateSqlSchemasFor = [carriage, locomotive];\n'; // as written to disk: the save ends a file with a newline
const genFilesForRun = (): GeneratedCodeFile[] => [
  new GeneratedCodeFile({
    relpath: 'index.ts',
    content: INDEX_CONTENT.trim(),
  }),
  new GeneratedCodeFile({
    relpath: 'carriage.ts',
    content: 'export const carriage = 1;',
  }),
  new GeneratedCodeFile({
    relpath: 'locomotive.ts',
    content: 'export const locomotive = 1;',
  }),
];

const writeIntoDeclarations = (input: {
  dir: string;
  name: string;
  content: string;
}): void => {
  mkdirSync(join(input.dir, DECLARATIONS_DIR), { recursive: true });
  writeFileSync(join(input.dir, DECLARATIONS_DIR, input.name), input.content);
};

const readFromDeclarations = (input: { dir: string; name: string }): string =>
  readFileSync(join(input.dir, DECLARATIONS_DIR, input.name), 'utf8');

const listDeclarations = (input: { dir: string }): string[] =>
  readdirSync(join(input.dir, DECLARATIONS_DIR)).sort();

// biome-ignore lint/suspicious/noControlCharactersInRegex: an ansi escape IS a control char
const ANSI_ESCAPE = /\u001B\[[0-9;]*m/g;

/**
 * .what = runs one save and returns the lines it logged
 * .why  = the `[RENAMED]` line is what a consumer reads on a run, so a test pins it
 * .mock = console.log, a spy that calls through to the real log
 * .why  = the save writes its `[RENAMED]` lines straight to the console, and its contract
 *         takes no logger to inject; a fake logger would need a change to that contract
 * .real = the save itself runs and writes real files here, and `generate.acceptance.test.ts` reads
 *         the same lines through the built binary, with no spy
 */
const saveAndGetLoggedLines = async (input: {
  dir: string;
}): Promise<string[]> => {
  const logSpy = jest.spyOn(console, 'log');
  try {
    await saveGeneratedSqlSchemaGeneratorCodeFiles({
      config: genConfigFor({ rootDir: input.dir }),
      files: genFilesForRun(),
    });
    return logSpy.mock.calls.flatMap((call) => [
      String(call[0]).replace(ANSI_ESCAPE, ''),
    ]);
  } finally {
    logSpy.mockRestore(); // restored on a throw too, so no later test captures this spy
  }
};

/**
 * .what = the lines of a run that a consumer reads as the fate of a renamed file
 * .why  = they are the contract of a renamed file, so a snapshot shows their text
 */
const getFateLines = (input: { lines: string[] }): string[] =>
  input.lines.filter((line) => /\[RENAMED\]/.test(line));

describe('saveGeneratedSqlSchemaGeneratorCodeFiles', () => {
  given('[case1] a dir with no declarations yet', () => {
    const dir = genTempDir({ slug: 'save-declarations-fresh' });

    when('[t0] a run saves', () => {
      useThen('it saves', async () => {
        await saveGeneratedSqlSchemaGeneratorCodeFiles({
          config: genConfigFor({ rootDir: dir }),
          files: genFilesForRun(),
        });
      });

      then('the index and one file per dobj are written', () => {
        expect(listDeclarations({ dir })).toEqual([
          'carriage.ts',
          'index.ts',
          'locomotive.ts',
        ]);
      });
    });
  });

  given(
    '[case2] [i001] an index with a hand-written line, since a consumer edited it',
    () => {
      // .why = the generator owns the full declaration set; a consumer who wants a different blend
      //        names a different target dir, so the index is rewritten from the full list
      const dir = genTempDir({ slug: 'save-declarations-hand-edited' });
      writeIntoDeclarations({
        dir,
        name: 'index.ts',
        content: [
          "import { carriage } from './carriage.ts';",
          "import { waveReport } from './waveReport.ts';",
          'export const generateSqlSchemasFor = [carriage, waveReport];',
        ].join('\n'),
      });

      when('[t0] a run saves', () => {
        useThen('it saves', async () => {
          await saveGeneratedSqlSchemaGeneratorCodeFiles({
            config: genConfigFor({ rootDir: dir }),
            files: genFilesForRun(),
          });
        });

        then('[i001] the index is the full generated list', () => {
          expect(readFromDeclarations({ dir, name: 'index.ts' })).toEqual(
            INDEX_CONTENT,
          );
        });

        then('[i001] the hand-written line is gone', () => {
          expect(readFromDeclarations({ dir, name: 'index.ts' })).not.toContain(
            'waveReport',
          );
        });
      });
    },
  );

  given(
    '[case3] [i001] an index that opens with the marker of a prior release',
    () => {
      // .why = a prior release let a first-line marker opt an index out of a rewrite; the full set
      //        has one owner now, so the marker no longer keeps a file
      const dir = genTempDir({ slug: 'save-declarations-prior-marker' });
      writeIntoDeclarations({
        dir,
        name: 'index.ts',
        content: [
          '// @sql-dao-generator curated',
          "import { waveReport } from './waveReport.ts';",
          'export const generateSqlSchemasFor = [waveReport];',
        ].join('\n'),
      });

      when('[t0] a run saves', () => {
        useThen('it saves', async () => {
          await saveGeneratedSqlSchemaGeneratorCodeFiles({
            config: genConfigFor({ rootDir: dir }),
            files: genFilesForRun(),
          });
        });

        then('[i001] the index is the full generated list', () => {
          expect(readFromDeclarations({ dir, name: 'index.ts' })).toEqual(
            INDEX_CONTENT,
          );
        });
      });
    },
  );

  given('[case4] a declarations dir with a letter-case variant file', () => {
    // .why = a hand rename that left `Locomotive.ts`; the index imports `./locomotive`
    const dir = genTempDir({ slug: 'save-declarations-case' });
    writeIntoDeclarations({
      dir,
      name: 'Locomotive.ts',
      content: 'export const stale = 1;',
    });

    when('[t0] a run saves', () => {
      const outcome = useThen('it saves', async () => ({
        lines: await saveAndGetLoggedLines({ dir }),
      }));

      then('the dir has `locomotive.ts` and no `Locomotive.ts`', () => {
        const names = listDeclarations({ dir });
        expect(names).toContain('locomotive.ts');
        expect(names).not.toContain('Locomotive.ts');
      });

      then('the run says it renamed the file', () => {
        expect(outcome.lines).toContainEqual(
          expect.stringContaining(
            `${DECLARATIONS_DIR}/Locomotive.ts → locomotive.ts`,
          ),
        );
        expect(outcome.lines).toContainEqual(
          expect.stringContaining('[RENAMED]'),
        );
        expect(getFateLines({ lines: outcome.lines })).toMatchSnapshot();
      });

      then('the file carries the generated content', () => {
        expect(readFromDeclarations({ dir, name: 'locomotive.ts' })).toContain(
          'export const locomotive',
        );
      });
    });

    when('[t1] the run saves again', () => {
      const outcome = useThen('it saves', async () => ({
        lines: await saveAndGetLoggedLines({ dir }),
      }));

      then('the run says no rename', () => {
        expect(
          outcome.lines.filter((line) => line.includes('[RENAMED]')),
        ).toEqual([]);
      });

      then('the dir is unchanged, so no rename occurs', () => {
        expect(listDeclarations({ dir })).toEqual([
          'carriage.ts',
          'index.ts',
          'locomotive.ts',
        ]);
        expect(
          existsSync(join(dir, DECLARATIONS_DIR, 'Locomotive.ts')),
        ).toEqual(false);
      });
    });
  });

  given('[case5] [i001] an index kept under a letter-case variant', () => {
    const dir = genTempDir({ slug: 'save-declarations-index-variant' });
    writeIntoDeclarations({
      dir,
      name: 'Index.ts',
      content: "export const generateSqlSchemasFor = ['hand-written'];",
    });

    when('[t0] a run saves', () => {
      useThen('it saves', async () => {
        await saveGeneratedSqlSchemaGeneratorCodeFiles({
          config: genConfigFor({ rootDir: dir }),
          files: genFilesForRun(),
        });
      });

      then('[i001] the dir has one `index.ts`, the full generated list', () => {
        expect(listDeclarations({ dir })).toEqual([
          'carriage.ts',
          'index.ts',
          'locomotive.ts',
        ]);
        expect(readFromDeclarations({ dir, name: 'index.ts' })).toEqual(
          INDEX_CONTENT,
        );
      });
    });
  });
});
