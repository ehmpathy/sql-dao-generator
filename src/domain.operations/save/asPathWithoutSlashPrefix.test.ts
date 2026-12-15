import { asPathWithoutSlashPrefix } from './asPathWithoutSlashPrefix';

describe('asPathWithoutSlashPrefix', () => {
  const cases = [
    {
      description: 'a slash at the front is dropped',
      given: { path: '/provision/schema/index.ts' },
      expect: 'provision/schema/index.ts',
    },
    {
      description: 'a path with no slash at the front is unchanged',
      given: { path: 'provision/schema/index.ts' },
      expect: 'provision/schema/index.ts',
    },
    {
      description: 'only the slash at the front is dropped',
      given: { path: '/a/b/' },
      expect: 'a/b/',
    },
  ];

  test.each(cases)('$description', (thisCase) => {
    expect(asPathWithoutSlashPrefix(thisCase.given)).toEqual(thisCase.expect);
  });
});
