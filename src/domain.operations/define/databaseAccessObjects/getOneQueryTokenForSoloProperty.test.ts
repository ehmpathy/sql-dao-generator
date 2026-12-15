import {
  DomainObjectPropertyType,
  DomainObjectReferenceMetadata,
  DomainObjectVariant,
} from 'domain-objects-metadata';

import { SqlSchemaExternalMethod } from '@/src/domain.objects/SqlSchemaExternalMetadata';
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
  external: SqlSchemaExternalMethod | null;
}): SqlSchemaPropertyMetadata =>
  new SqlSchemaPropertyMetadata({
    name: input.name,
    isUpdatable: false,
    isNullable: true,
    isArray: false,
    isDatabaseGenerated: false,
    external: input.external
      ? {
          method: input.external,
          domainObjectName: 'Instructor',
          origin: 'surfschool/svc-instructor',
        }
      : null,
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
      external: null,
    },
    expect: { token: 'city' },
  },
  {
    description:
      'a ref to an external entity binds the uuid column, under its sql name in camel case',
    given: {
      domainObjectPropertyName: 'instructorRef',
      sqlSchemaPropertyName: 'instructor_uuid',
      method: null,
      external: SqlSchemaExternalMethod.EXPLICIT,
    },
    expect: { token: 'instructorUuid' },
  },
  {
    description:
      'a nested literal key binds its id, by the sql name in camel case',
    given: {
      domainObjectPropertyName: 'geocode',
      sqlSchemaPropertyName: 'geocode_id',
      method: SqlSchemaReferenceMethod.DIRECT_BY_NESTING,
      external: null,
    },
    expect: { token: 'geocodeId' },
  },
  {
    description: 'a declared ref key binds the uuid of the ref',
    given: {
      domainObjectPropertyName: 'carriageRef',
      sqlSchemaPropertyName: 'carriage_id',
      method: SqlSchemaReferenceMethod.DIRECT_BY_DECLARATION,
      external: null,
    },
    expect: { token: 'carriageUuid' },
  },
  {
    description: 'an implicit uuid key binds its domain field name',
    given: {
      domainObjectPropertyName: 'carriageUuid',
      sqlSchemaPropertyName: 'carriage_id',
      method: SqlSchemaReferenceMethod.IMPLICIT_BY_UUID,
      external: null,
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
          external: thisCase.given.external,
        }),
      });
      expect(token).toEqual(thisCase.expect.token);
    }),
  );
});
