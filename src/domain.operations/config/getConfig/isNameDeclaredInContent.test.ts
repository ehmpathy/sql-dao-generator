import { isNameDeclaredInContent } from './isNameDeclaredInContent';

describe('isNameDeclaredInContent', () => {
  const cases = [
    {
      description: 'a class declaration',
      given: { name: 'Locomotive', content: 'export class Locomotive {}' },
      expect: true,
    },
    {
      description: 'an interface declaration',
      given: { name: 'Locomotive', content: 'export interface Locomotive {}' },
      expect: true,
    },
    {
      description: 'a barrel re-export',
      given: {
        name: 'Locomotive',
        content: "export { Locomotive } from './Locomotive';",
      },
      expect: false,
    },
    {
      description: 'a longer name with the name as its prefix',
      given: { name: 'Train', content: 'export class TrainEngineer {}' },
      expect: false,
    },
    {
      description: 'a name with a regex metacharacter, matched literally',
      given: { name: 'A.B', content: 'export class AxB {}' },
      expect: false,
    },
  ];

  test.each(cases)('$description', (thisCase) => {
    expect(isNameDeclaredInContent(thisCase.given)).toEqual(thisCase.expect);
  });
});
