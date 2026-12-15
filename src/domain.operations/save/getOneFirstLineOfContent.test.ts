import { getOneFirstLineOfContent } from './getOneFirstLineOfContent';

describe('getOneFirstLineOfContent', () => {
  const cases = [
    {
      description: 'the first line of many',
      given: { content: '// marker\nexport const a = 1;\n' },
      expect: '// marker',
    },
    {
      description: 'the first line is trimmed',
      given: { content: '  // marker  \nexport const a = 1;' },
      expect: '// marker',
    },
    {
      description: 'a content of one line',
      given: { content: '// marker' },
      expect: '// marker',
    },
    {
      description: 'an empty content has an empty first line',
      given: { content: '' },
      expect: '',
    },
  ];

  test.each(cases)('$description', (thisCase) => {
    expect(getOneFirstLineOfContent(thisCase.given)).toEqual(thisCase.expect);
  });
});
