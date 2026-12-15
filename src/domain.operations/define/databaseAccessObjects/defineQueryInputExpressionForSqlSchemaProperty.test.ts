import {
  DomainObjectPropertyType,
  DomainObjectVariant,
} from 'domain-objects-metadata';

import { SqlSchemaExternalMethod } from '@/src/domain.objects/SqlSchemaExternalMetadata';
import { SqlSchemaReferenceMethod } from '@/src/domain.objects/SqlSchemaReferenceMetadata';
import { SqlSchemaToDomainObjectRelationship } from '@/src/domain.objects/SqlSchemaToDomainObjectRelationship';

import { defineQueryInputExpressionForSqlSchemaProperty } from './defineQueryInputExpressionForSqlSchemaProperty';

describe('defineQueryInputExpressionForSqlSchemaProperty', () => {
  it('should define the input expression correctly for a standard column-lookup property', () => {
    const expression = defineQueryInputExpressionForSqlSchemaProperty({
      sqlSchemaName: 'train_engineer',
      sqlSchemaProperty: {
        name: 'social_security_number_hash',
        isArray: false,
        isNullable: false,
        isUpdatable: false,
        isDatabaseGenerated: false,
        external: null,
        reference: null,
      },
      domainObjectProperty: {
        name: 'socialSecurityNumberHash',
        type: DomainObjectPropertyType.STRING,
      },
      allSqlSchemaRelationships: [], // not needed for this one
    });
    expect(expression).toEqual(':socialSecurityNumberHash');
  });
  it('should define the input expression as the plain uuid input for a ref to an external entity', () => {
    const expression = defineQueryInputExpressionForSqlSchemaProperty({
      sqlSchemaName: 'lesson_search_scope',
      sqlSchemaProperty: {
        name: 'instructor_uuid',
        isArray: false,
        isNullable: false,
        isUpdatable: false,
        isDatabaseGenerated: false,
        external: {
          method: SqlSchemaExternalMethod.EXPLICIT,
          domainObjectName: 'Instructor',
          origin: 'surfschool/svc-instructor',
        },
        reference: null,
      },
      domainObjectProperty: {
        name: 'instructorRef',
        type: DomainObjectPropertyType.REFERENCE,
        of: { name: 'Instructor', extends: DomainObjectVariant.DOMAIN_ENTITY },
      },
      allSqlSchemaRelationships: [], // an external entity has no relationship
    });
    expect(expression).toEqual(':instructorUuid');
  });
  it('should define the input expression correctly for a solo IMPLICIT_BY_UUID reference', () => {
    const expression = defineQueryInputExpressionForSqlSchemaProperty({
      sqlSchemaName: 'train',
      sqlSchemaProperty: {
        name: 'lead_engineer_id',
        isArray: false,
        isNullable: false,
        isUpdatable: false,
        isDatabaseGenerated: false,
        external: null,
        reference: {
          method: SqlSchemaReferenceMethod.IMPLICIT_BY_UUID,
          of: {
            name: 'TrainEngineer',
            extends: DomainObjectVariant.DOMAIN_ENTITY,
          },
        },
      },
      domainObjectProperty: {
        name: 'leadEngineerUuid',
        type: DomainObjectPropertyType.STRING,
      },
      allSqlSchemaRelationships: [
        new SqlSchemaToDomainObjectRelationship({
          name: { domainObject: 'TrainEngineer', sqlSchema: 'train_engineer' },
          properties: [],
          decorations: {
            alias: { domainObject: null },
            unique: {
              sqlSchema: null,
              domainObject: null,
            },
          },
        }),
      ], // not needed for this one
    });
    expect(expression).toEqual(
      '(SELECT id FROM train_engineer WHERE train_engineer.uuid = :leadEngineerUuid)',
    );
  });
  it('should define the input expression correctly for a solo DIRECT_BY_DECLARATION reference', () => {
    const expression = defineQueryInputExpressionForSqlSchemaProperty({
      sqlSchemaName: 'carriage_cargo',
      sqlSchemaProperty: {
        name: 'carriage_id',
        isArray: false,
        isNullable: false,
        isUpdatable: false,
        isDatabaseGenerated: false,
        external: null,
        reference: {
          method: SqlSchemaReferenceMethod.DIRECT_BY_DECLARATION,
          of: {
            name: 'Carriage',
            extends: DomainObjectVariant.DOMAIN_ENTITY,
          },
        },
      },
      domainObjectProperty: {
        name: 'carriageRef',
        type: DomainObjectPropertyType.REFERENCE,
      },
      allSqlSchemaRelationships: [
        new SqlSchemaToDomainObjectRelationship({
          name: { domainObject: 'Carriage', sqlSchema: 'carriage' },
          properties: [],
          decorations: {
            alias: { domainObject: null },
            unique: {
              sqlSchema: null,
              domainObject: null,
            },
          },
        }),
      ], // not needed for this one
    });
    expect(expression).toEqual(
      '(SELECT id FROM carriage WHERE carriage.uuid = :carriageUuid)',
    );
  });
  it('should define the input expression correctly for a solo DIRECT_BY_NESTING reference', () => {
    const expression = defineQueryInputExpressionForSqlSchemaProperty({
      sqlSchemaName: 'train_located_event',
      sqlSchemaProperty: {
        name: 'geocode_id',
        isArray: false,
        isNullable: false,
        isUpdatable: false,
        isDatabaseGenerated: false,
        external: null,
        reference: {
          method: SqlSchemaReferenceMethod.DIRECT_BY_NESTING,
          of: {
            name: 'Geocode',
            extends: DomainObjectVariant.DOMAIN_LITERAL,
          },
        },
      },
      domainObjectProperty: {
        name: 'geocode',
        type: DomainObjectPropertyType.REFERENCE,
        of: {
          name: 'Geocode',
          extends: DomainObjectVariant.DOMAIN_LITERAL,
        },
      },
      allSqlSchemaRelationships: [
        new SqlSchemaToDomainObjectRelationship({
          name: { domainObject: 'Geocode', sqlSchema: 'geocode' },
          properties: [
            {
              domainObject: {
                name: 'latitude',
                type: DomainObjectPropertyType.NUMBER,
              },
              sqlSchema: {
                name: 'latitude',
                isArray: false,
                isNullable: false,
                isUpdatable: false,
                isDatabaseGenerated: false,
                external: null,
                reference: null,
              },
            },
            {
              domainObject: {
                name: 'longitude',
                type: DomainObjectPropertyType.NUMBER,
              },
              sqlSchema: {
                name: 'longitude',
                isArray: false,
                isNullable: false,
                isUpdatable: false,
                isDatabaseGenerated: false,
                external: null,
                reference: null,
              },
            },
          ],
          decorations: {
            alias: { domainObject: null },
            unique: {
              sqlSchema: null,
              domainObject: null,
            },
          },
        }),
      ],
    });
    expect(expression).toEqual(':geocodeId');
  });
  it('should define the input expression correctly for an array of IMPLICIT_BY_UUID references', () => {
    const expression = defineQueryInputExpressionForSqlSchemaProperty({
      sqlSchemaName: 'train',
      sqlSchemaProperty: {
        name: 'assigned_engineer_ids',
        isArray: true,
        isNullable: false,
        isUpdatable: false,
        isDatabaseGenerated: false,
        external: null,
        reference: {
          method: SqlSchemaReferenceMethod.IMPLICIT_BY_UUID,
          of: {
            name: 'TrainEngineer',
            extends: DomainObjectVariant.DOMAIN_ENTITY,
          },
        },
      },
      domainObjectProperty: {
        name: 'assignedEngineerUuids',
        type: DomainObjectPropertyType.ARRAY,
        of: {
          type: DomainObjectPropertyType.STRING,
        },
      },
      allSqlSchemaRelationships: [
        new SqlSchemaToDomainObjectRelationship({
          name: { domainObject: 'TrainEngineer', sqlSchema: 'train_engineer' },
          properties: [],
          decorations: {
            alias: { domainObject: null },
            unique: {
              sqlSchema: null,
              domainObject: null,
            },
          },
        }),
      ], // not needed for this one
    });
    expect(expression).toContain('COALESCE(array_agg(train_engineer.id'); // should select an array of ids, with coalesce to treat empty array
    expect(expression).toContain(
      'array_agg(train_engineer.id ORDER BY train_engineer_ref.array_order_index)',
    ); // should select them by persisted array order
    expect(expression).toContain('FROM train_engineer'); // from the right table
    expect(expression).toContain(
      'JOIN unnest(:assignedEngineerUuids::uuid[]) WITH ORDINALITY',
    ); // using 'unnest' for performance gains,  using "ordinality" so that we can preserve persisted array_order_index
    expect(expression).toContain(
      'train_engineer_ref (uuid, array_order_index)',
    ); // name the unnested w/ ordinality table well
    expect(expression).toContain(
      'ON train_engineer.uuid = train_engineer_ref.uuid',
    ); // filtered on the right id
    expect(expression).toMatchSnapshot();
  });
  it('should define the input expression correctly for an array of DIRECT_BY_NESTING reference', () => {
    const expression = defineQueryInputExpressionForSqlSchemaProperty({
      sqlSchemaName: 'train_located_event',
      sqlSchemaProperty: {
        name: 'geocode_ids',
        isArray: true,
        isNullable: false,
        isUpdatable: false,
        isDatabaseGenerated: false,
        external: null,
        reference: {
          method: SqlSchemaReferenceMethod.DIRECT_BY_NESTING,
          of: {
            name: 'Geocode',
            extends: DomainObjectVariant.DOMAIN_LITERAL,
          },
        },
      },
      domainObjectProperty: {
        name: 'geocodes',
        type: DomainObjectPropertyType.ARRAY,
        of: {
          type: DomainObjectPropertyType.REFERENCE,
          of: {
            name: 'Geocode',
            extends: DomainObjectVariant.DOMAIN_LITERAL,
          },
        },
      },
      allSqlSchemaRelationships: [
        new SqlSchemaToDomainObjectRelationship({
          name: { domainObject: 'Geocode', sqlSchema: 'geocode' },
          properties: [
            {
              domainObject: {
                name: 'latitude',
                type: DomainObjectPropertyType.NUMBER,
              },
              sqlSchema: {
                name: 'latitude',
                isArray: false,
                isNullable: false,
                isUpdatable: false,
                isDatabaseGenerated: false,
                external: null,
                reference: null,
              },
            },
            {
              domainObject: {
                name: 'longitude',
                type: DomainObjectPropertyType.NUMBER,
              },
              sqlSchema: {
                name: 'longitude',
                isArray: false,
                isNullable: false,
                isUpdatable: false,
                isDatabaseGenerated: false,
                external: null,
                reference: null,
              },
            },
          ],
          decorations: {
            alias: { domainObject: null },
            unique: {
              sqlSchema: null,
              domainObject: null,
            },
          },
        }),
      ],
    });
    expect(expression).toEqual(':geocodeIds');
  });
});
