import { getAllRelativeImportSpecifiers } from './getAllRelativeImportSpecifiers';

describe('getAllRelativeImportSpecifiers', () => {
  const cases = [
    {
      description: 'a neighbor import loses its `.ts` extension',
      given: { code: "import { a } from './a.ts';" },
      expect: ['./a'],
    },
    {
      description: 'a peer import is listed too',
      given: { code: "import { a } from '../shared/a';" },
      expect: ['../shared/a'],
    },
    {
      description: 'a double quote reads as a single quote',
      given: { code: 'import { a } from "./a";' },
      expect: ['./a'],
    },
    {
      description: 'a package import is no relative import',
      given: { code: "import { a } from 'sql-schema-generator';" },
      expect: [],
    },
    {
      description: 'each import is listed, in order',
      given: {
        code: [
          "import { a } from './a.ts';",
          "import { z } from 'zod';",
          "import { b } from './b';",
        ].join('\n'),
      },
      expect: ['./a', './b'],
    },
  ];

  test.each(cases)('$description', (thisCase) => {
    expect(getAllRelativeImportSpecifiers(thisCase.given)).toEqual(
      thisCase.expect,
    );
  });
});
