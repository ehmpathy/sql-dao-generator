import { getAllDeclarationModuleNames } from './getAllDeclarationModuleNames';

const asFile = (relpath: string) => ({ relpath, content: '' });

describe('getAllDeclarationModuleNames', () => {
  const cases = [
    {
      description: 'a per-object file loses its extension',
      given: { files: [asFile('locomotive.ts'), asFile('train.ts')] },
      expect: ['locomotive', 'train'],
    },
    {
      description: 'both index twins are no per-object module',
      given: {
        files: [
          asFile('index.ts'),
          asFile('index.generated.ts'),
          asFile('locomotive.ts'),
        ],
      },
      expect: ['locomotive'],
    },
    {
      description: 'a file in a nested dir is no declaration module',
      given: { files: [asFile('nested/deep.ts'), asFile('locomotive.ts')] },
      expect: ['locomotive'],
    },
    {
      description: 'a file that is no `.ts` is no declaration module',
      given: { files: [asFile('readme.md'), asFile('locomotive.ts')] },
      expect: ['locomotive'],
    },
    {
      description: 'no files, no names',
      given: { files: [] },
      expect: [],
    },
  ];

  test.each(cases)('$description', (thisCase) => {
    expect(getAllDeclarationModuleNames(thisCase.given)).toEqual(
      thisCase.expect,
    );
  });
});
