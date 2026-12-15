import {
  DomainObjectMetadata,
  DomainObjectPropertyType,
  DomainObjectVariant,
} from 'domain-objects-metadata';
import { given, then, when } from 'test-fns';

import { getAllExternalDomainLiterals } from './getAllExternalDomainLiterals';

const gen = (input: {
  name: string;
  extend: DomainObjectVariant;
  origin: string | null;
}) =>
  new DomainObjectMetadata({
    name: input.name,
    extends: input.extend,
    properties: {
      uuid: { name: 'uuid', type: DomainObjectPropertyType.STRING },
    },
    decorations: {
      origin: input.origin,
      alias: null,
      primary: null,
      unique: null,
      updatable: null,
    },
  });

describe('getAllExternalDomainLiterals', () => {
  given(
    'a literal with an origin, a literal without, and an external entity',
    () => {
      const literalWithOrigin = gen({
        name: 'Geocode',
        extend: DomainObjectVariant.DOMAIN_LITERAL,
        origin: 'surfschool/svc-geo',
      });
      const literalWithout = gen({
        name: 'Price',
        extend: DomainObjectVariant.DOMAIN_LITERAL,
        origin: null,
      });
      const externalEntity = gen({
        name: 'Instructor',
        extend: DomainObjectVariant.DOMAIN_ENTITY,
        origin: 'surfschool/svc-instructor',
      });

      when('the literals that declare an origin are listed', () => {
        then('only the literal with an origin is listed', () => {
          expect(
            getAllExternalDomainLiterals({
              domainObjects: [
                literalWithOrigin,
                literalWithout,
                externalEntity,
              ],
            }),
          ).toEqual([literalWithOrigin]);
        });
      });
    },
  );
});
