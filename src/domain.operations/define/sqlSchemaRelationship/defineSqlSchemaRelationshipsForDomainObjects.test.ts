import {
  DomainObjectMetadata,
  DomainObjectPropertyType,
  DomainObjectVariant,
} from 'domain-objects-metadata';
import { getError, given, then, when } from 'test-fns';

import { SqlSchemaExternalMethod } from '@/src/domain.objects/SqlSchemaExternalMetadata';
import {
  defineDaoFindByMethodCodeForDomainObject,
  FindByQueryType,
} from '@/src/domain.operations/define/databaseAccessObjects/defineDaoFindByMethodCodeForDomainObject';
import { defineDaoUpsertMethodCodeForDomainObject } from '@/src/domain.operations/define/databaseAccessObjects/defineDaoUpsertMethodCodeForDomainObject';
import { defineDaoUtilCastMethodCodeForDomainObject } from '@/src/domain.operations/define/databaseAccessObjects/defineDaoUtilCastMethodCodeForDomainObject';
import { defineQuerySelectExpressionForSqlSchemaProperty } from '@/src/domain.operations/define/databaseAccessObjects/defineQuerySelectExpressionForSqlSchemaProperty';
import { defineSqlSchemaGeneratorCodeForDomainObject } from '@/src/domain.operations/define/sqlSchemaGenerator/defineSqlSchemaGeneratorCodeForDomainObject';

import { defineSqlSchemaRelationshipsForDomainObjects } from './defineSqlSchemaRelationshipsForDomainObjects';

const ORIGIN = 'ehmpathy/svc-service';

const genService = (overrides?: {
  origin?: string | null;
  primary?: string[] | null;
}) =>
  new DomainObjectMetadata({
    name: 'Service',
    extends: DomainObjectVariant.DOMAIN_ENTITY,
    properties: {
      uuid: { name: 'uuid', type: DomainObjectPropertyType.STRING },
      slug: { name: 'slug', type: DomainObjectPropertyType.STRING },
    },
    decorations: {
      origin: overrides?.origin === undefined ? ORIGIN : overrides.origin,
      alias: null,
      primary: overrides?.primary === undefined ? ['uuid'] : overrides.primary,
      unique: ['slug'],
      updatable: [],
    },
  });

const genScope = (input: { refKind: 'DECLARED' | 'IMPLICIT' }) =>
  new DomainObjectMetadata({
    name: 'LessonSearchScope',
    extends: DomainObjectVariant.DOMAIN_ENTITY,
    properties: {
      id: { name: 'id', type: DomainObjectPropertyType.NUMBER },
      uuid: { name: 'uuid', type: DomainObjectPropertyType.STRING },
      region: { name: 'region', type: DomainObjectPropertyType.STRING },
      ...(input.refKind === 'DECLARED'
        ? {
            serviceRef: {
              name: 'serviceRef',
              type: DomainObjectPropertyType.REFERENCE,
              nullable: true,
              of: {
                name: 'Service',
                extends: DomainObjectVariant.DOMAIN_ENTITY,
              },
            },
          }
        : {
            serviceUuid: {
              name: 'serviceUuid',
              type: DomainObjectPropertyType.STRING,
              nullable: true,
            },
          }),
    },
    decorations: {
      origin: null,
      alias: null,
      primary: null,
      unique: ['region'],
      updatable: [],
    },
  });

describe('defineSqlSchemaRelationshipsForDomainObjects', () => {
  given('[case1] a set with an entity another service owns', () => {
    const domainObjects = [genService(), genScope({ refKind: 'DECLARED' })];

    when('[t0] relationships are defined', () => {
      const relationships = defineSqlSchemaRelationshipsForDomainObjects({
        domainObjects,
      });

      then(
        'the external entity gets no relationship, so no table or dao',
        () => {
          expect(relationships.map((r) => r.name.domainObject)).toEqual([
            'LessonSearchScope',
          ]);
        },
      );

      then('the declared ref is a plain uuid column, with no reference', () => {
        const serviceField = relationships[0]!.properties.find(
          (p) => p.domainObject?.name === 'serviceRef',
        )!;
        expect(serviceField.sqlSchema.name).toEqual('service_uuid');
        expect(serviceField.sqlSchema.reference).toEqual(null);
        expect(serviceField.sqlSchema.external).toEqual({
          method: SqlSchemaExternalMethod.DECLARED,
          domainObjectName: 'Service',
          origin: ORIGIN,
        });
      });

      then('the schema code declares a uuid column with no fk', () => {
        const code = defineSqlSchemaGeneratorCodeForDomainObject({
          domainObject: domainObjects[1]!,
          sqlSchemaRelationship: relationships[0]!,
        });
        expect(code).toContain(
          'service_uuid: { ...prop.UUID(), nullable: true }',
        );
        expect(code).not.toContain('prop.REFERENCES(service)');
        expect(code).toMatchSnapshot();
      });

      then('the upsert passes the uuid, and refuses a by-unique ref', () => {
        const code = defineDaoUpsertMethodCodeForDomainObject({
          domainObject: domainObjects[1]!,
          sqlSchemaRelationship: relationships[0]!,
          allSqlSchemaRelationships: relationships,
        });
        expect(code).toContain(':serviceUuid');
        expect(code).toContain('isRefByPrimary({ of: Service })');
        expect(code).toContain('ConstraintError.throw(');
        expect(code).not.toContain('serviceDao');
        expect(code).toMatchSnapshot();
      });

      then('the cast reads the uuid back into a by-primary ref', () => {
        const code = defineDaoUtilCastMethodCodeForDomainObject({
          domainObject: domainObjects[1]!,
          sqlSchemaRelationship: relationships[0]!,
        });
        expect(code).toContain(
          'serviceRef: dbObject.service_uuid === null ? null : { uuid: dbObject.service_uuid }',
        );
        expect(code).toMatchSnapshot();
      });

      then('the find selects the uuid column, with no subquery', () => {
        const code = defineDaoFindByMethodCodeForDomainObject({
          domainObject: domainObjects[1]!,
          sqlSchemaRelationship: relationships[0]!,
          allSqlSchemaRelationships: relationships,
          findByQueryType: FindByQueryType.UNIQUE,
        });
        expect(code).toContain('lesson_search_scope.service_uuid');
        expect(code).not.toContain('serviceDao');
        expect(code).toMatchSnapshot();
      });
    });

    when('[t1] relationships are defined a second time', () => {
      then('the result is identical, so a regenerate is idempotent', () => {
        const first = defineSqlSchemaRelationshipsForDomainObjects({
          domainObjects,
        });
        const second = defineSqlSchemaRelationshipsForDomainObjects({
          domainObjects,
        });
        expect(second).toEqual(first);
      });
    });
  });

  given('[case1b] a required declared ref to an external entity', () => {
    const scopeRequired = new DomainObjectMetadata({
      ...genScope({ refKind: 'DECLARED' }),
      properties: {
        ...genScope({ refKind: 'DECLARED' }).properties,
        serviceRef: {
          name: 'serviceRef',
          type: DomainObjectPropertyType.REFERENCE,
          required: true,
          of: { name: 'Service', extends: DomainObjectVariant.DOMAIN_ENTITY },
        },
      },
    });
    const domainObjects = [genService(), scopeRequired];

    when('[t0] relationships are defined', () => {
      const relationships = defineSqlSchemaRelationshipsForDomainObjects({
        domainObjects,
      });

      then(
        'the column has no nullable flag, and the cast drops its null branch',
        () => {
          const schemaCode = defineSqlSchemaGeneratorCodeForDomainObject({
            domainObject: scopeRequired,
            sqlSchemaRelationship: relationships[0]!,
          });
          expect(schemaCode).toContain('service_uuid: prop.UUID(),');
          const castCode = defineDaoUtilCastMethodCodeForDomainObject({
            domainObject: scopeRequired,
            sqlSchemaRelationship: relationships[0]!,
          });
          expect(castCode).toContain(
            'serviceRef: { uuid: dbObject.service_uuid }',
          );
          expect(castCode).not.toContain('dbObject.service_uuid === null');
          expect(schemaCode).toMatchSnapshot();
          expect(castCode).toMatchSnapshot();
        },
      );
    });
  });

  given('[case1c] a ref to an external entity, in the unique key', () => {
    const scopeUniqueOnRef = new DomainObjectMetadata({
      ...genScope({ refKind: 'DECLARED' }),
      properties: {
        ...genScope({ refKind: 'DECLARED' }).properties,
        serviceRef: {
          name: 'serviceRef',
          type: DomainObjectPropertyType.REFERENCE,
          required: true,
          of: { name: 'Service', extends: DomainObjectVariant.DOMAIN_ENTITY },
        },
      },
      decorations: {
        origin: null,
        alias: null,
        primary: null,
        unique: ['region', 'serviceRef'],
        updatable: [],
      },
    });
    const domainObjects = [genService(), scopeUniqueOnRef];

    when('[t0] the find-by-unique dao is defined', () => {
      const relationships = defineSqlSchemaRelationshipsForDomainObjects({
        domainObjects,
      });
      const code = defineDaoFindByMethodCodeForDomainObject({
        domainObject: scopeUniqueOnRef,
        sqlSchemaRelationship: relationships[0]!,
        allSqlSchemaRelationships: relationships,
        findByQueryType: FindByQueryType.UNIQUE,
      });

      then(
        'the query input passes the uuid of a by-primary ref, with no external dao lookup',
        () => {
          expect(code).toContain('isRefByPrimary({ of: Service })');
          expect(code).toContain('ConstraintError.throw(');
          expect(code).not.toContain('serviceDao');
          expect(code).toMatchSnapshot();
        },
      );
    });
  });

  given(
    '[case1d] a parent entity that nests a literal which refs an external entity',
    () => {
      const scopeLiteral = new DomainObjectMetadata({
        name: 'LessonSearchScope',
        extends: DomainObjectVariant.DOMAIN_LITERAL,
        properties: {
          region: { name: 'region', type: DomainObjectPropertyType.STRING },
          serviceRef: {
            name: 'serviceRef',
            type: DomainObjectPropertyType.REFERENCE,
            nullable: true,
            of: { name: 'Service', extends: DomainObjectVariant.DOMAIN_ENTITY },
          },
        },
        decorations: {
          origin: null,
          alias: null,
          primary: null,
          unique: null,
          updatable: null,
        },
      });
      const lessonSearch = new DomainObjectMetadata({
        name: 'LessonSearch',
        extends: DomainObjectVariant.DOMAIN_ENTITY,
        properties: {
          id: { name: 'id', type: DomainObjectPropertyType.NUMBER },
          uuid: { name: 'uuid', type: DomainObjectPropertyType.STRING },
          scope: {
            name: 'scope',
            type: DomainObjectPropertyType.REFERENCE,
            of: {
              name: 'LessonSearchScope',
              extends: DomainObjectVariant.DOMAIN_LITERAL,
            },
          },
        },
        decorations: {
          origin: null,
          alias: null,
          primary: null,
          unique: ['uuid'],
          updatable: [],
        },
      });
      const domainObjects = [genService(), scopeLiteral, lessonSearch];

      when('[t0] the parent find and the nested cast are defined', () => {
        const relationships = defineSqlSchemaRelationshipsForDomainObjects({
          domainObjects,
        });
        const parentRelationship = relationships.find(
          (r) => r.name.domainObject === 'LessonSearch',
        )!;
        const literalRelationship = relationships.find(
          (r) => r.name.domainObject === 'LessonSearchScope',
        )!;

        then(
          'the parent select carries the uuid column inside the nested json object',
          () => {
            const scopeField = parentRelationship.properties.find(
              (p) => p.domainObject?.name === 'scope',
            )!;
            const code = defineQuerySelectExpressionForSqlSchemaProperty({
              sqlSchemaName: 'lesson_search',
              sqlSchemaProperty: scopeField.sqlSchema,
              domainObjectProperty: scopeField.domainObject!,
              allSqlSchemaRelationships: relationships,
            });
            expect(code).toContain(
              "'service_uuid', lesson_search_scope.service_uuid",
            );
            expect(code).not.toContain('FROM service');
            expect(code).toMatchSnapshot();
          },
        );

        then('the nested literal casts to a by-primary ref', () => {
          const code = defineDaoUtilCastMethodCodeForDomainObject({
            domainObject: scopeLiteral,
            sqlSchemaRelationship: literalRelationship,
          });
          expect(code).toContain(
            'serviceRef: dbObject.service_uuid === null ? null : { uuid: dbObject.service_uuid }',
          );
          expect(code).toMatchSnapshot();
        });
      });
    },
  );

  given('[case2] an implicit uuid that points at an external entity', () => {
    const domainObjects = [genService(), genScope({ refKind: 'IMPLICIT' })];

    when('[t0] relationships are defined', () => {
      const relationships = defineSqlSchemaRelationshipsForDomainObjects({
        domainObjects,
      });

      then('the column keeps its name, as a plain uuid with no fk', () => {
        const field = relationships[0]!.properties.find(
          (p) => p.domainObject?.name === 'serviceUuid',
        )!;
        expect(field.sqlSchema.name).toEqual('service_uuid');
        expect(field.sqlSchema.reference).toEqual(null);
        expect(field.sqlSchema.external?.domainObjectName).toEqual('Service');
      });

      then('the schema code and the cast treat it as a plain uuid', () => {
        const scope = domainObjects[1]!;
        const schemaCode = defineSqlSchemaGeneratorCodeForDomainObject({
          domainObject: scope,
          sqlSchemaRelationship: relationships[0]!,
        });
        const castCode = defineDaoUtilCastMethodCodeForDomainObject({
          domainObject: scope,
          sqlSchemaRelationship: relationships[0]!,
        });
        expect(schemaCode).not.toContain('prop.REFERENCES(service)');
        expect(schemaCode).toMatchSnapshot();
        expect(castCode).toMatchSnapshot();
      });
    });
  });

  given(
    '[case2c] an array of implicit uuids that point at an external entity',
    () => {
      const scopeWithUuidArray = new DomainObjectMetadata({
        name: 'LessonSearchScope',
        extends: DomainObjectVariant.DOMAIN_ENTITY,
        properties: {
          id: { name: 'id', type: DomainObjectPropertyType.NUMBER },
          uuid: { name: 'uuid', type: DomainObjectPropertyType.STRING },
          serviceUuids: {
            name: 'serviceUuids',
            type: DomainObjectPropertyType.ARRAY,
            of: { type: DomainObjectPropertyType.STRING },
          },
        },
        decorations: {
          origin: null,
          alias: null,
          primary: null,
          unique: ['uuid'],
          updatable: [],
        },
      });

      when('[t0] relationships are defined', () => {
        const relationships = defineSqlSchemaRelationshipsForDomainObjects({
          domainObjects: [genService(), scopeWithUuidArray],
        });

        then(
          'the column is a plain array, with no fk and no join table',
          () => {
            const field = relationships[0]!.properties.find(
              (p) => p.domainObject?.name === 'serviceUuids',
            )!;
            expect(field.sqlSchema.isArray).toEqual(true);
            expect(field.sqlSchema.reference).toEqual(null);
          },
        );
      });
    },
  );

  given('[case2b] an external event', () => {
    const externalEvent = new DomainObjectMetadata({
      name: 'ServiceDeployedEvent',
      extends: DomainObjectVariant.DOMAIN_EVENT,
      properties: {
        uuid: { name: 'uuid', type: DomainObjectPropertyType.STRING },
      },
      decorations: {
        origin: ORIGIN,
        alias: null,
        primary: null,
        unique: ['uuid'],
        updatable: null,
      },
    });

    when('[t0] relationships are defined', () => {
      then('it is skipped, as an external entity is', () => {
        expect(
          defineSqlSchemaRelationshipsForDomainObjects({
            domainObjects: [externalEvent],
          }),
        ).toEqual([]);
      });
    });
  });

  given('[case3] an external entity that no local entity references', () => {
    when('[t0] relationships are defined', () => {
      then('it is skipped and the set defines without error', () => {
        const relationships = defineSqlSchemaRelationshipsForDomainObjects({
          domainObjects: [genService()],
        });
        expect(relationships).toEqual([]);
      });
    });
  });

  given('[case4] a domain literal that declares origin', () => {
    const literal = new DomainObjectMetadata({
      name: 'Price',
      extends: DomainObjectVariant.DOMAIN_LITERAL,
      properties: {
        amount: { name: 'amount', type: DomainObjectPropertyType.STRING },
      },
      decorations: {
        origin: ORIGIN,
        alias: null,
        primary: null,
        unique: null,
        updatable: [],
      },
    });

    when('[t0] relationships are defined', () => {
      then('it is refused, with the fix named', async () => {
        const error = await getError(async () =>
          defineSqlSchemaRelationshipsForDomainObjects({
            domainObjects: [literal],
          }),
        );
        expect(error).toBeInstanceOf(Error);
        expect(error.message).toContain(
          'a domain literal can not declare static origin',
        );
        expect(error.message).toContain('fix:');
        expect(error.message).toMatchSnapshot();
      });
    });
  });

  given('[case5] a ref to an entity outside the generation set', () => {
    when('[t0] relationships are defined', () => {
      then('it is refused, with the fix named', async () => {
        const error = await getError(async () =>
          defineSqlSchemaRelationshipsForDomainObjects({
            domainObjects: [genScope({ refKind: 'DECLARED' })],
          }),
        );
        expect(error.message).toContain('outside the generation set');
        expect(error.message).toContain('fix:');
        expect(error.message).toMatchSnapshot();
      });
    });
  });

  given('[case6] an external entity that is not keyed by uuid', () => {
    const cases = [
      {
        label: 'a non-uuid primary',
        primary: ['slug'],
        plainAttributeFix: '`serviceSlug: string`',
      },
      {
        label: 'an absent primary',
        primary: null,
        plainAttributeFix: 'persist the key in a plain attribute',
      },
    ];
    cases.forEach(({ label, primary, plainAttributeFix }) => {
      when(`[t0] it declares ${label}`, () => {
        then(
          'a declared ref to it is refused, with the fix named',
          async () => {
            const error = await getError(async () =>
              defineSqlSchemaRelationshipsForDomainObjects({
                domainObjects: [
                  genService({ primary }),
                  genScope({ refKind: 'DECLARED' }),
                ],
              }),
            );
            expect(error.message).toContain("not ['uuid']");
            expect(error.message).toContain(plainAttributeFix);
            expect(error.message).toContain('fix:');
            expect(error.message).toMatchSnapshot();
          },
        );
      });
    });
  });

  given('[case8] an array of declared refs to an external entity', () => {
    const scopeWithRefArray = new DomainObjectMetadata({
      name: 'LessonSearchScope',
      extends: DomainObjectVariant.DOMAIN_ENTITY,
      properties: {
        id: { name: 'id', type: DomainObjectPropertyType.NUMBER },
        uuid: { name: 'uuid', type: DomainObjectPropertyType.STRING },
        serviceRefs: {
          name: 'serviceRefs',
          type: DomainObjectPropertyType.ARRAY,
          of: {
            type: DomainObjectPropertyType.REFERENCE,
            of: {
              name: 'Service',
              extends: DomainObjectVariant.DOMAIN_ENTITY,
            },
          },
        },
      },
      decorations: {
        origin: null,
        alias: null,
        primary: null,
        unique: ['uuid'],
        updatable: [],
      },
    });

    when('[t0] relationships are defined', () => {
      then('it is refused by the extant array-of-entity check', async () => {
        const error = await getError(async () =>
          defineSqlSchemaRelationshipsForDomainObjects({
            domainObjects: [genService(), scopeWithRefArray],
          }),
        );
        expect(error.message).toContain('found directly nested');
        expect(error.message).toMatchSnapshot();
      });
    });
  });

  given(
    '[case6b] a declared ref and an implicit uuid that name one column',
    () => {
      const scopeWithBoth = new DomainObjectMetadata({
        name: 'LessonSearchScope',
        extends: DomainObjectVariant.DOMAIN_ENTITY,
        properties: {
          id: { name: 'id', type: DomainObjectPropertyType.NUMBER },
          uuid: { name: 'uuid', type: DomainObjectPropertyType.STRING },
          serviceRef: {
            name: 'serviceRef',
            type: DomainObjectPropertyType.REFERENCE,
            of: {
              name: 'Service',
              extends: DomainObjectVariant.DOMAIN_ENTITY,
            },
          },
          serviceUuid: {
            name: 'serviceUuid',
            type: DomainObjectPropertyType.STRING,
          },
        },
        decorations: {
          origin: null,
          alias: null,
          primary: null,
          unique: ['uuid'],
          updatable: [],
        },
      });

      when('[t0] relationships are defined', () => {
        then('it is refused, and names both fields', async () => {
          const error = await getError(async () =>
            defineSqlSchemaRelationshipsForDomainObjects({
              domainObjects: [genService(), scopeWithBoth],
            }),
          );
          expect(error.message).toContain('service_uuid');
          expect(error.message).toContain('serviceRef');
          expect(error.message).toContain('serviceUuid');
          expect(error.message).toMatchSnapshot();
        });
      });
    },
  );

  given('[case7] a local entity, not external', () => {
    when('[t0] a declared ref targets it', () => {
      then('the ref stays a foreign key, as before', () => {
        const relationships = defineSqlSchemaRelationshipsForDomainObjects({
          domainObjects: [
            genService({ origin: null }),
            genScope({ refKind: 'DECLARED' }),
          ],
        });
        const scope = relationships.find(
          (r) => r.name.domainObject === 'LessonSearchScope',
        )!;
        const field = scope.properties.find(
          (p) => p.domainObject?.name === 'serviceRef',
        )!;
        expect(field.sqlSchema.name).toEqual('service_id');
        expect(field.sqlSchema.reference?.of.name).toEqual('Service');
        expect(field.sqlSchema.external).toEqual(null);
      });
    });
  });
});
