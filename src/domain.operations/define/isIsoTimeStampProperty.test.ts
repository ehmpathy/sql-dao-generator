import {
  type DomainObjectPropertyMetadata,
  DomainObjectPropertyType,
} from 'domain-objects-metadata';
import { given, then, when } from 'test-fns';

import { isIsoTimeStampProperty } from './isIsoTimeStampProperty';

const TEST_CASES: {
  description: string;
  given: { property: DomainObjectPropertyMetadata };
  expect: { output: boolean };
}[] = [
  {
    description: 'an IsoTimeStamp nominal is the iso time stamp',
    given: {
      property: {
        name: 'createdAt',
        type: DomainObjectPropertyType.NOMINAL,
        of: {
          name: 'IsoTimeStamp',
          primitive: DomainObjectPropertyType.STRING,
        },
      },
    },
    expect: { output: true },
  },
  {
    // .why = a nominal records its brand name, so a lookalike brand over the same primitive is not it
    description: 'a Uuid nominal over the same primitive is not',
    given: {
      property: {
        name: 'createdAt',
        type: DomainObjectPropertyType.NOMINAL,
        of: { name: 'Uuid', primitive: DomainObjectPropertyType.STRING },
      },
    },
    expect: { output: false },
  },
  {
    description: 'a bare string is not',
    given: {
      property: { name: 'createdAt', type: DomainObjectPropertyType.STRING },
    },
    expect: { output: false },
  },
  {
    description: 'a Date is not',
    given: {
      property: { name: 'createdAt', type: DomainObjectPropertyType.DATE },
    },
    expect: { output: false },
  },
];

describe('isIsoTimeStampProperty', () => {
  given('[case1] a field of each declared type', () => {
    TEST_CASES.forEach((thisCase) =>
      when(`[t0] the field is ${thisCase.description}`, () => {
        then(`it answers ${thisCase.expect.output}`, () => {
          expect(isIsoTimeStampProperty(thisCase.given.property)).toEqual(
            thisCase.expect.output,
          );
        });
      }),
    );
  });
});
