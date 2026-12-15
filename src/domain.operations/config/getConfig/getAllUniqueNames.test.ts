import { getAllUniqueNames } from './getAllUniqueNames';

describe('getAllUniqueNames', () => {
  const cases = [
    {
      description: 'a name given twice is listed once',
      given: { names: ['Train', 'Locomotive', 'Train'] },
      expect: ['Locomotive', 'Train'],
    },
    {
      description: 'names come in alphabetical order',
      given: { names: ['Train', 'Carriage', 'Locomotive'] },
      expect: ['Carriage', 'Locomotive', 'Train'],
    },
    {
      description: 'no names, no output',
      given: { names: [] },
      expect: [],
    },
  ];

  test.each(cases)('$description', (thisCase) => {
    expect(getAllUniqueNames(thisCase.given)).toEqual(thisCase.expect);
  });
});
