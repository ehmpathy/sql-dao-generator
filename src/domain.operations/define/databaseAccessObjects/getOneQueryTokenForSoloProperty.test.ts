import {
  DomainObjectPropertyType,
  DomainObjectReferenceMetadata,
  DomainObjectVariant,
} from 'domain-objects-metadata';

import { SqlSchemaPropertyMetadata } from '@/src/domain.objects/SqlSchemaPropertyMetadata';
import {
  SqlSchemaReferenceMetadata,
  SqlSchemaReferenceMethod,
} from '@/src/domain.objects/SqlSchemaReferenceMetadata';

import { getOneQueryTokenForSoloProperty } from './getOneQueryTokenForSoloProperty';

/**
 * .what = builds the sql-schema half of the input, with a reference of the given method or none
 * .why  = each case varies one axis, the reference method; the rest is fixed
 */
const asSqlSchemaProperty = (input: {
  name: string;
  method: SqlSchemaReferenceMethod | null;
}): SqlSchemaPropertyMetadata =>
  new SqlSchemaPropertyMetadata({
    name: input.name,
    isUpdatable: false,
    isNullable: true,
    isArray: false,
    isDatabaseGenerated: false,
    reference: input.method
      ? new SqlSchemaReferenceMetadata({
          method: input.method,
          of: new DomainObjectReferenceMetadata({
            name: 'Carriage',
            extends: DomainObjectVariant.DOMAIN_ENTITY,
          }),
        })
      : null,
  });

const TEST_CASES = [
  {
    description: 'a plain key binds its domain field name',
    given: {
      domainObjectPropertyName: 'city',
      sqlSchemaPropertyName: 'city',
      method: null,
    },
    expect: { token: 'city' },
  },
  {
    description:
      'a nested literal key binds its id, by the sql name in camel case',
    given: {
      domainObjectPropertyName: 'geocode',
      sqlSchemaPropertyName: 'geocode_id',
      method: SqlSchemaReferenceMethod.DIRECT_BY_NESTING,
    },
    expect: { token: 'geocodeId' },
  },
  {
    description: 'a declared ref key binds the uuid of the ref',
    given: {
      domainObjectPropertyName: 'carriageRef',
      sqlSchemaPropertyName: 'carriage_id',
      method: SqlSchemaReferenceMethod.DIRECT_BY_DECLARATION,
    },
    expect: { token: 'carriageUuid' },
  },
  {
    description: 'an implicit uuid key binds its domain field name',
    given: {
      domainObjectPropertyName: 'carriageUuid',
      sqlSchemaPropertyName: 'carriage_id',
      method: SqlSchemaReferenceMethod.IMPLICIT_BY_UUID,
    },
    expect: { token: 'carriageUuid' },
  },
];

describe('getOneQueryTokenForSoloProperty', () => {
  TEST_CASES.forEach((thisCase) =>
    test(thisCase.description, () => {
      const token = getOneQueryTokenForSoloProperty({
        domainObjectProperty: {
          name: thisCase.given.domainObjectPropertyName,
          type: DomainObjectPropertyType.STRING,
          nullable: true,
        },
        sqlSchemaProperty: asSqlSchemaProperty({
          name: thisCase.given.sqlSchemaPropertyName,
          method: thisCase.given.method,
        }),
      });
      expect(token).toEqual(thisCase.expect.token);
    }),
  );
});
