import { mkdirSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { genTempDir, getError, given, then, useThen, when } from 'test-fns';

import { UserInputError } from '@/src/domain.operations/UserInputError';

import { getDomainObjectsBarrel } from './getDomainObjectsBarrel';

/**
 * .what = writes a repo layout into a fresh temp dir and hands back its dir
 * .why  = each case needs a different barrel layout; a temp dir keeps each hermetic
 */
const genRepoAt = (input: {
  slug: string;
  files: Record<string, string>;
}): string => {
  const dir = genTempDir({ slug: input.slug });
  for (const [relpath, content] of Object.entries(input.files)) {
    mkdirSync(dirname(join(dir, relpath)), { recursive: true });
    writeFileSync(join(dir, relpath), content);
  }
  return dir;
};

const FILE_SURFER = `
import { DomainEntity } from 'domain-objects';
export interface Surfer { uuid?: string; name: string }
export class Surfer extends DomainEntity<Surfer> implements Surfer {
  public static unique = ['name'] as const;
}
`;
const FILE_BOARD = `
import { DomainEntity } from 'domain-objects';
export interface Board { uuid?: string; serial: string }
export class Board extends DomainEntity<Board> implements Board {
  public static unique = ['serial'] as const;
}
`;
const FILE_BARREL_ALL = `export * from './Surfer';\nexport { Board } from './Board';\n`;
const FILE_BARREL_SHORT = `export * from './Surfer';\n`;

describe('getDomainObjectsBarrel', () => {
  given('[case1] a repo with only src/domain.objects — the issue', () => {
    // .why = the best-practice layout has no src/domain; it must work with no key
    const configDir = genRepoAt({
      slug: 'barrel-domain-objects-only',
      files: {
        'src/domain.objects/Surfer.ts': FILE_SURFER,
        'src/domain.objects/Board.ts': FILE_BOARD,
        'src/domain.objects/index.ts': FILE_BARREL_ALL,
      },
    });

    when('[t0] no key is set', () => {
      const outcome = useThen('the barrel is picked', async () =>
        getDomainObjectsBarrel({
          configDir,
          configured: null,
          domainObjectNames: ['Surfer', 'Board'],
        }),
      );

      then('it detects src/domain.objects', () => {
        expect(outcome).toEqual({
          path: 'src/domain.objects',
          mech: 'IMPLICIT',
        });
      });
    });

    when('[t1] a key points at a path with no file', () => {
      const outcome = useThen('the read fails loud', async () => ({
        error: await getError(async () =>
          getDomainObjectsBarrel({
            configDir,
            configured: 'src/domain.object',
            domainObjectNames: ['Surfer', 'Board'],
          }),
        ),
      }));

      then('it refuses, and never falls back to detection', () => {
        expect(outcome.error).toBeInstanceOf(UserInputError);
        expect(outcome.error.message).toContain('points at no file');
        expect(outcome.error.message).toContain(
          'src/domain.object.ts, src/domain.object/index.ts',
        );
      });

      then('the message matches snapshot', () => {
        expect(outcome.error.message).toMatchSnapshot();
      });
    });

    when('[t2] a key carries an #export suffix', () => {
      const outcome = useThen('the read fails loud', async () => ({
        error: await getError(async () =>
          getDomainObjectsBarrel({
            configDir,
            configured: 'src/domain.objects#Surfer',
            domainObjectNames: ['Surfer'],
          }),
        ),
      }));

      then('it refuses, and the fix names the suffix', () => {
        expect(outcome.error).toBeInstanceOf(UserInputError);
        expect(outcome.error.message).toContain('no .ts and no #export');
      });
    });

    when('[t3] a key names the same barrel that detection would pick', () => {
      // .why = the key and detection agree, so the key adds only the EXPLICIT tag
      const outcome = useThen('the barrel is picked', async () =>
        getDomainObjectsBarrel({
          configDir,
          configured: 'src/domain.objects',
          domainObjectNames: ['Surfer', 'Board'],
        }),
      );

      then('it imports that barrel, tagged as configured', () => {
        expect(outcome).toEqual({
          path: 'src/domain.objects',
          mech: 'EXPLICIT',
        });
      });
    });
  });

  given('[case2] a repo with both src/domain and src/domain.objects', () => {
    // .why = src/domain is the first candidate, so a repo whose daos compile keeps its import
    const configDir = genRepoAt({
      slug: 'barrel-both',
      files: {
        'src/domain.objects/Surfer.ts': FILE_SURFER,
        'src/domain.objects/Board.ts': FILE_BOARD,
        'src/domain.objects/index.ts': FILE_BARREL_ALL,
        'src/domain.ts': `export * from './domain.objects';\n`,
      },
    });

    when('[t0] no key is set', () => {
      const outcome = useThen('the barrel is picked', async () =>
        getDomainObjectsBarrel({
          configDir,
          configured: null,
          domainObjectNames: ['Surfer', 'Board'],
        }),
      );

      then('it detects src/domain, so the import stays byte-identical', () => {
        expect(outcome).toEqual({ path: 'src/domain', mech: 'IMPLICIT' });
      });
    });

    when('[t1] a key names src/domain.objects', () => {
      const outcome = useThen('the barrel is picked', async () =>
        getDomainObjectsBarrel({
          configDir,
          configured: 'src/domain.objects',
          domainObjectNames: ['Surfer', 'Board'],
        }),
      );

      then('the key wins over the barrel detection would pick', () => {
        expect(outcome).toEqual({
          path: 'src/domain.objects',
          mech: 'EXPLICIT',
        });
      });
    });
  });

  given('[case3] a repo with a custom barrel only', () => {
    const configDir = genRepoAt({
      slug: 'barrel-custom',
      files: {
        'src/entities/Surfer.ts': FILE_SURFER,
        'src/entities/index.ts': FILE_BARREL_SHORT,
      },
    });

    when('[t0] no key is set', () => {
      const outcome = useThen('the read fails loud', async () => ({
        error: await getError(async () =>
          getDomainObjectsBarrel({
            configDir,
            configured: null,
            domainObjectNames: ['Surfer'],
          }),
        ),
      }));

      then('it refuses, names every path tried, and teaches the key', () => {
        expect(outcome.error).toBeInstanceOf(UserInputError);
        expect(outcome.error.message).toContain(
          'src/domain.ts, src/domain/index.ts, src/domain.objects.ts, src/domain.objects/index.ts',
        );
        expect(outcome.error.message).toContain(
          'generates.daos.using.domainObjects',
        );
      });

      then('the message matches snapshot', () => {
        expect(outcome.error.message).toMatchSnapshot();
      });
    });

    when('[t1] a key names the custom barrel', () => {
      const outcome = useThen('the barrel is picked', async () =>
        getDomainObjectsBarrel({
          configDir,
          configured: 'src/entities',
          domainObjectNames: ['Surfer'],
        }),
      );

      then('it imports the custom barrel', () => {
        expect(outcome).toEqual({ path: 'src/entities', mech: 'EXPLICIT' });
      });
    });
  });

  given('[case4] a detected barrel that lacks a domain object', () => {
    // .why = a stale barrel would ship daos that fail tsc; it must refuse at its cause
    const configDir = genRepoAt({
      slug: 'barrel-short',
      files: {
        'src/domain.objects/Surfer.ts': FILE_SURFER,
        'src/domain.objects/Board.ts': FILE_BOARD,
        'src/domain.objects/index.ts': FILE_BARREL_ALL,
        'src/domain.ts': `export * from './domain.objects/Surfer';\n`,
      },
    });

    when('[t0] no key is set', () => {
      const outcome = useThen('the read fails loud', async () => ({
        error: await getError(async () =>
          getDomainObjectsBarrel({
            configDir,
            configured: null,
            domainObjectNames: ['Surfer', 'Board'],
          }),
        ),
      }));

      then('it refuses, and names the absent export', () => {
        expect(outcome.error).toBeInstanceOf(UserInputError);
        expect(outcome.error.message).toContain(
          'the domain objects barrel src/domain does not export Board',
        );
      });

      then('the fix names the key that settles it', () => {
        expect(outcome.error.message).toContain(
          'domainObjects: src/domain.objects',
        );
      });

      then('the message matches snapshot', () => {
        expect(outcome.error.message).toMatchSnapshot();
      });
    });

    when('[t1] a key names the barrel that exports every name', () => {
      const outcome = useThen('the barrel is picked', async () =>
        getDomainObjectsBarrel({
          configDir,
          configured: 'src/domain.objects',
          domainObjectNames: ['Surfer', 'Board'],
        }),
      );

      then('the key settles it', () => {
        expect(outcome).toEqual({
          path: 'src/domain.objects',
          mech: 'EXPLICIT',
        });
      });
    });
  });

  given('[case6] a barrel that reaches a domain object by an alias', () => {
    // .why = introspect follows relative exports only, so an alias barrel reads as short a name;
    //        a repo whose daos compile must not be refused for it
    const configDir = genRepoAt({
      slug: 'barrel-aliased',
      files: {
        'src/domain.objects/Surfer.ts': FILE_SURFER,
        'src/domain.objects/index.ts': `export * from '@/src/domain.objects/Surfer';\n`,
      },
    });

    when('[t0] no key is set', () => {
      const outcome = useThen('the barrel is picked, with a warn', async () => {
        // .mock = console.warn, silenced; the calls are read from the spy
        // .why = the warn is the output under test, and a real write would spill the line into the ci log
        // .real = generate.acceptance.test.ts [t11] runs the real warn through ./bin/run
        const spy = jest.spyOn(console, 'warn').mockImplementation(() => {});
        try {
          const barrel = getDomainObjectsBarrel({
            configDir,
            configured: null,
            domainObjectNames: ['Surfer'],
          });
          return {
            barrel,
            warns: Array.from(spy.mock.calls, (call) => String(call[0])),
          };
        } finally {
          spy.mockRestore();
        }
      });

      then('it picks the barrel and refuses no run', () => {
        expect(outcome.barrel).toEqual({
          path: 'src/domain.objects',
          mech: 'IMPLICIT',
        });
      });

      then('it warns that the exports are unverified', () => {
        expect(outcome.warns).toMatchSnapshot();
      });
    });
  });

  given('[case6b] a relative shim over a barrel that reaches an alias', () => {
    // .why = the alias sits one re-export deeper than the picked barrel; the repo still compiles
    const configDir = genRepoAt({
      slug: 'barrel-aliased-deep',
      files: {
        'src/domain.objects/Surfer.ts': FILE_SURFER,
        'src/domain.objects/index.ts': `export * from '@/src/domain.objects/Surfer';\n`,
        'src/domain.ts': `export * from './domain.objects';\n`,
      },
    });

    when('[t0] no key is set', () => {
      const outcome = useThen('the barrel is picked, with a warn', async () => {
        // .mock = console.warn, silenced; the calls are read from the spy
        // .why = the warn is the output under test, and a real write would spill the line into the ci log
        // .real = generate.acceptance.test.ts [t11] runs the real warn through ./bin/run
        const spy = jest.spyOn(console, 'warn').mockImplementation(() => {});
        try {
          const barrel = getDomainObjectsBarrel({
            configDir,
            configured: null,
            domainObjectNames: ['Surfer', 'Board'],
          });
          return {
            barrel,
            warns: Array.from(spy.mock.calls, (call) => String(call[0])),
          };
        } finally {
          spy.mockRestore();
        }
      });

      then('it picks the shim and refuses no run', () => {
        expect(outcome.barrel).toEqual({
          path: 'src/domain',
          mech: 'IMPLICIT',
        });
      });

      then('it warns that every absent export is unverified', () => {
        expect(outcome.warns).toMatchSnapshot();
      });
    });
  });

  given(
    '[case6c] a barrel that imports a util by an alias and omits a name',
    () => {
      // .why = an alias import supplies no export, so the omitted name is a real absence
      const configDir = genRepoAt({
        slug: 'barrel-alias-import-mixed',
        files: {
          'src/domain.objects/Surfer.ts': FILE_SURFER,
          'src/domain.objects/Board.ts': FILE_BOARD,
          'src/domain.objects/index.ts': `import { log } from '@/src/util';\nexport * from './Surfer';\n`,
        },
      });

      when('[t0] no key is set', () => {
        const outcome = useThen('the read fails loud', async () => ({
          error: await getError(async () =>
            getDomainObjectsBarrel({
              configDir,
              configured: null,
              domainObjectNames: ['Surfer', 'Board'],
            }),
          ),
        }));

        then('it refuses, and names the absent export', () => {
          expect(outcome.error).toBeInstanceOf(UserInputError);
          expect(outcome.error.message).toContain('does not export Board');
        });
      });
    },
  );

  given(
    '[case6d] a barrel that re-exports an installed package and omits a name',
    () => {
      // .why = a package cannot supply the consumer's own domain objects, so the absence is real
      const configDir = genRepoAt({
        slug: 'barrel-package-reexport',
        files: {
          'node_modules/domain-objects/package.json':
            '{"name":"domain-objects"}\n',
          'src/domain.objects/Surfer.ts': FILE_SURFER,
          'src/domain.objects/Board.ts': FILE_BOARD,
          'src/domain.objects/index.ts': `export * from 'domain-objects';\nexport * from './Surfer';\n`,
        },
      });

      when('[t0] no key is set', () => {
        const outcome = useThen('the read fails loud', async () => ({
          error: await getError(async () =>
            getDomainObjectsBarrel({
              configDir,
              configured: null,
              domainObjectNames: ['Surfer', 'Board'],
            }),
          ),
        }));

        then('it refuses, and names the absent export', () => {
          expect(outcome.error).toBeInstanceOf(UserInputError);
          expect(outcome.error.message).toContain('does not export Board');
        });
      });
    },
  );

  given(
    '[case6e] a barrel that re-exports a package hoisted to a parent dir',
    () => {
      // .why = a monorepo installs packages at its root, above the dir the config sits in
      const root = genRepoAt({
        slug: 'barrel-package-hoisted',
        files: {
          'node_modules/domain-objects/package.json':
            '{"name":"domain-objects"}\n',
          'packages/app/src/domain.objects/Surfer.ts': FILE_SURFER,
          'packages/app/src/domain.objects/Board.ts': FILE_BOARD,
          'packages/app/src/domain.objects/index.ts': `export * from 'domain-objects';\nexport * from './Surfer';\n`,
        },
      });

      when('[t0] no key is set', () => {
        const outcome = useThen('the read fails loud', async () => ({
          error: await getError(async () =>
            getDomainObjectsBarrel({
              configDir: join(root, 'packages/app'),
              configured: null,
              domainObjectNames: ['Surfer', 'Board'],
            }),
          ),
        }));

        then('it refuses, since a hoisted package is no alias', () => {
          expect(outcome.error).toBeInstanceOf(UserInputError);
          expect(outcome.error.message).toContain('does not export Board');
        });
      });
    },
  );

  given(
    '[case6f] a barrel that imports a domain object and never exports it',
    () => {
      // .why = a recorded bound of the cheap read, pinned so an exact check flips it on purpose:
      //        introspect reaches what a barrel imports, so this barrel passes
      const configDir = genRepoAt({
        slug: 'barrel-import-without-export',
        files: {
          'src/domain.objects/Surfer.ts': FILE_SURFER,
          'src/domain.objects/Board.ts': FILE_BOARD,
          'src/domain.objects/index.ts': `import { Board } from './Board';\nexport * from './Surfer';\nexport const boardKind = typeof Board;\n`,
        },
      });

      when('[t0] no key is set', () => {
        const outcome = useThen('the barrel is picked', async () =>
          getDomainObjectsBarrel({
            configDir,
            configured: null,
            domainObjectNames: ['Surfer', 'Board'],
          }),
        );

        then(
          'it passes, since the check cannot tell an import from an export',
          () => {
            expect(outcome).toEqual({
              path: 'src/domain.objects',
              mech: 'IMPLICIT',
            });
          },
        );
      });
    },
  );

  given('[case7] a key that is an empty string', () => {
    // .why = a key written and left empty is a key that points at no file, never an unset key
    const configDir = genRepoAt({
      slug: 'barrel-empty-key',
      files: {
        'src/domain.objects/Surfer.ts': FILE_SURFER,
        'src/domain.objects/index.ts': `export * from './Surfer';\n`,
      },
    });

    when('[t0] the key is empty', () => {
      const outcome = useThen('the read fails loud', async () => ({
        error: await getError(async () =>
          getDomainObjectsBarrel({
            configDir,
            configured: '',
            domainObjectNames: ['Surfer'],
          }),
        ),
      }));

      then('it refuses, with no fall back to detection', () => {
        expect(outcome.error).toBeInstanceOf(UserInputError);
        expect(outcome.error.message).toContain('is empty');
      });

      then('the message matches snapshot', () => {
        expect(outcome.error.message).toMatchSnapshot();
      });
    });
  });

  given('[case5] a repo with no barrel at all', () => {
    const configDir = genRepoAt({
      slug: 'barrel-none',
      files: { 'src/util.ts': 'export const x = 1;\n' },
    });

    when('[t0] no key is set', () => {
      const outcome = useThen('the read fails loud', async () => ({
        error: await getError(async () =>
          getDomainObjectsBarrel({
            configDir,
            configured: null,
            domainObjectNames: [],
          }),
        ),
      }));

      then('it refuses with the same fix as a custom layout', () => {
        expect(outcome.error).toBeInstanceOf(UserInputError);
        expect(outcome.error.message).toContain(
          'no domain objects barrel was found',
        );
      });
    });
  });

  /**
   * .what = one case per refusal layout not walked above, by data
   * .why  = each refusal layout owes a real test; their shared logic needs the
   *         layout × key × exports product walked, not argued
   */
  const FILE_UTIL = 'export const x = 1;\n';
  const CELL_CASES: {
    cell: string;
    files: Record<string, string>;
    configured: string | null;
    phrase: string;
  }[] = [
    {
      cell: 'no barrel, key names a real file that is no barrel',
      files: { 'src/util.ts': FILE_UTIL },
      configured: 'src/util',
      phrase:
        'the domain objects barrel src/util does not export Surfer, Board',
    },
    {
      cell: 'a dir named index.ts is no barrel file, so no barrel is found',
      files: { 'src/domain.objects/index.ts/Surfer.ts': FILE_SURFER },
      configured: null,
      phrase: 'no domain objects barrel was found',
    },
    {
      cell: 'custom barrel, key set and not found',
      files: {
        'src/entities/Surfer.ts': FILE_SURFER,
        'src/entities/Board.ts': FILE_BOARD,
        'src/entities/index.ts': FILE_BARREL_ALL,
      },
      configured: 'src/entites',
      phrase: 'points at no file',
    },
    {
      cell: 'a key that carries the .ts suffix',
      files: {
        'src/domain.objects/Surfer.ts': FILE_SURFER,
        'src/domain.objects/Board.ts': FILE_BOARD,
        'src/domain.objects/index.ts': FILE_BARREL_ALL,
      },
      configured: 'src/domain.objects/index.ts',
      phrase: 'src/domain.objects/index.ts.ts',
    },
    {
      cell: 'no barrel, key set and not found',
      files: { 'src/util.ts': FILE_UTIL },
      configured: 'src/domain.objects',
      phrase: 'points at no file',
    },
    {
      cell: 'src/domain barrel, key carries an #export',
      files: {
        'src/domain.objects/Surfer.ts': FILE_SURFER,
        'src/domain.objects/Board.ts': FILE_BOARD,
        'src/domain.ts': `export * from './domain.objects/Surfer';\nexport * from './domain.objects/Board';\n`,
      },
      configured: 'src/domain#Surfer',
      phrase: 'src/domain#Surfer.ts',
    },
    {
      cell: 'only src/domain.objects, detected, short a name',
      files: {
        'src/domain.objects/Surfer.ts': FILE_SURFER,
        'src/domain.objects/Board.ts': FILE_BOARD,
        'src/domain.objects/index.ts': FILE_BARREL_SHORT,
      },
      configured: null,
      phrase:
        'the domain objects barrel src/domain.objects does not export Board',
    },
    {
      cell: 'src/domain barrel, key set and found, short a name',
      files: {
        'src/domain.objects/Surfer.ts': FILE_SURFER,
        'src/domain.objects/Board.ts': FILE_BOARD,
        'src/domain.objects/index.ts': FILE_BARREL_ALL,
        'src/domain.ts': `export * from './domain.objects/Surfer';\n`,
      },
      configured: 'src/domain',
      phrase: 'the domain objects barrel src/domain does not export Board',
    },
    {
      cell: 'only src/domain.objects, key set and found, short a name',
      files: {
        'src/domain.objects/Surfer.ts': FILE_SURFER,
        'src/domain.objects/Board.ts': FILE_BOARD,
        'src/domain.objects/index.ts': FILE_BARREL_SHORT,
      },
      configured: 'src/domain.objects',
      phrase:
        'the domain objects barrel src/domain.objects does not export Board',
    },
    {
      cell: 'custom barrel, key set and found, short a name',
      files: {
        'src/entities/Surfer.ts': FILE_SURFER,
        'src/entities/Board.ts': FILE_BOARD,
        'src/entities/index.ts': FILE_BARREL_SHORT,
      },
      configured: 'src/entities',
      phrase: 'the domain objects barrel src/entities does not export Board',
    },
  ];

  CELL_CASES.forEach((cellCase, index) => {
    given(`[case${8 + index}] cell ${cellCase.cell}`, () => {
      const configDir = genRepoAt({
        slug: `barrel-cell-${8 + index}`,
        files: cellCase.files,
      });

      when('[t0] the barrel is picked', () => {
        const outcome = useThen('the read fails loud', async () => ({
          error: await getError(async () =>
            getDomainObjectsBarrel({
              configDir,
              configured: cellCase.configured,
              domainObjectNames: ['Surfer', 'Board'],
            }),
          ),
        }));

        then('it refuses, and names the cause', () => {
          expect(outcome.error).toBeInstanceOf(UserInputError);
          expect(outcome.error.message).toContain(cellCase.phrase);
        });

        then('the message matches snapshot', () => {
          expect(outcome.error.message).toMatchSnapshot();
        });
      });
    });
  });
});
