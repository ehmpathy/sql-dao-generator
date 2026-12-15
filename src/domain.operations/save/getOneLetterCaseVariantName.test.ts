import { getOneLetterCaseVariantName } from './getOneLetterCaseVariantName';

const TEST_CASES = [
  {
    description: 'finds the one variant that differs by letter case',
    given: {
      names: ['index.ts', 'Locomotive.ts'],
      canonicalName: 'locomotive.ts',
    },
    expect: { output: 'Locomotive.ts' },
  },
  {
    description: 'answers undefined when no name differs only by letter case',
    given: {
      names: ['index.ts', 'carriage.ts'],
      canonicalName: 'locomotive.ts',
    },
    expect: { output: undefined },
  },
  {
    description: 'answers undefined for the canonical name itself',
    given: { names: ['locomotive.ts'], canonicalName: 'locomotive.ts' },
    expect: { output: undefined },
  },
  {
    description:
      'picks the first variant by sort order, whatever the input order',
    given: {
      names: ['LOCOMOTIVE.ts', 'Locomotive.ts'],
      canonicalName: 'locomotive.ts',
    },
    expect: { output: 'LOCOMOTIVE.ts' },
  },
  {
    description: 'picks the same variant when the input order is reversed',
    given: {
      names: ['Locomotive.ts', 'LOCOMOTIVE.ts'],
      canonicalName: 'locomotive.ts',
    },
    expect: { output: 'LOCOMOTIVE.ts' },
  },
];

describe('getOneLetterCaseVariantName', () => {
  for (const thisCase of TEST_CASES) {
    test(thisCase.description, () => {
      const output = getOneLetterCaseVariantName(thisCase.given);
      expect(output).toEqual(thisCase.expect.output);
    });
  }
});
