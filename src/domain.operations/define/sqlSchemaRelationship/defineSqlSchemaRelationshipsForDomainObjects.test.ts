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

const ORIGIN = 'surfschool/svc-instructor';

const genInstructor = (overrides?: {
  origin?: string | null;
  primary?: string[] | null;
}) =>
  new DomainObjectMetadata({
    name: 'Instructor',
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

const genScope = (input: { refKind: 'EXPLICIT' | 'IMPLICIT' }) =>
  new DomainObjectMetadata({
    name: 'LessonSearchScope',
    extends: DomainObjectVariant.DOMAIN_ENTITY,
    properties: {
      id: { name: 'id', type: DomainObjectPropertyType.NUMBER },
      uuid: { name: 'uuid', type: DomainObjectPropertyType.STRING },
      region: { name: 'region', type: DomainObjectPropertyType.STRING },
      ...(input.refKind === 'EXPLICIT'
        ? {
            instructorRef: {
              name: 'instructorRef',
              type: DomainObjectPropertyType.REFERENCE,
              nullable: true,
              of: {
                name: 'Instructor',
                extends: DomainObjectVariant.DOMAIN_ENTITY,
              },
            },
          }
        : {
            instructorUuid: {
              name: 'instructorUuid',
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
  given('[case1] a set with an entity another team owns', () => {
    const domainObjects = [genInstructor(), genScope({ refKind: 'EXPLICIT' })];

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
        const instructorField = relationships[0]!.properties.find(
          (p) => p.domainObject?.name === 'instructorRef',
        )!;
        expect(instructorField.sqlSchema.name).toEqual('instructor_uuid');
        expect(instructorField.sqlSchema.reference).toEqual(null);
        expect(instructorField.sqlSchema.external).toEqual({
          method: SqlSchemaExternalMethod.EXPLICIT,
          domainObjectName: 'Instructor',
          origin: ORIGIN,
        });
      });

      then('the schema code declares a uuid column with no fk', () => {
        const code = defineSqlSchemaGeneratorCodeForDomainObject({
          domainObject: domainObjects[1]!,
          sqlSchemaRelationship: relationships[0]!,
        });
        expect(code).toContain(
          'instructor_uuid: { ...prop.UUID(), nullable: true }',
        );
        expect(code).not.toContain('prop.REFERENCES(instructor)');
        expect(code).toMatchSnapshot();
      });

      then('the upsert passes the uuid, and refuses a by-unique ref', () => {
        const code = defineDaoUpsertMethodCodeForDomainObject({
          domainObject: domainObjects[1]!,
          sqlSchemaRelationship: relationships[0]!,
          allSqlSchemaRelationships: relationships,
        });
        expect(code).toContain(':instructorUuid');
        expect(code).toContain('isRefByPrimary({ of: Instructor })');
        expect(code).toContain('ConstraintError.throw(');
        expect(code).not.toContain('instructorDao');
        expect(code).toMatchSnapshot();
      });

      then('the cast reads the uuid back into a by-primary ref', () => {
        const code = defineDaoUtilCastMethodCodeForDomainObject({
          domainObject: domainObjects[1]!,
          sqlSchemaRelationship: relationships[0]!,
        });
        expect(code).toContain(
          'instructorRef: dbObject.instructor_uuid === null ? null : { uuid: dbObject.instructor_uuid }',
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
        expect(code).toContain('lesson_search_scope.instructor_uuid');
        expect(code).not.toContain('instructorDao');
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
      ...genScope({ refKind: 'EXPLICIT' }),
      properties: {
        ...genScope({ refKind: 'EXPLICIT' }).properties,
        instructorRef: {
          name: 'instructorRef',
          type: DomainObjectPropertyType.REFERENCE,
          required: true,
          of: {
            name: 'Instructor',
            extends: DomainObjectVariant.DOMAIN_ENTITY,
          },
        },
      },
    });
    const domainObjects = [genInstructor(), scopeRequired];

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
          expect(schemaCode).toContain('instructor_uuid: prop.UUID(),');
          const castCode = defineDaoUtilCastMethodCodeForDomainObject({
            domainObject: scopeRequired,
            sqlSchemaRelationship: relationships[0]!,
          });
          expect(castCode).toContain(
            'instructorRef: { uuid: dbObject.instructor_uuid }',
          );
          expect(castCode).not.toContain('dbObject.instructor_uuid === null');
          expect(schemaCode).toMatchSnapshot();
          expect(castCode).toMatchSnapshot();
        },
      );
    });
  });

  given('[case1c] a ref to an external entity, in the unique key', () => {
    const scopeUniqueOnRef = new DomainObjectMetadata({
      ...genScope({ refKind: 'EXPLICIT' }),
      properties: {
        ...genScope({ refKind: 'EXPLICIT' }).properties,
        instructorRef: {
          name: 'instructorRef',
          type: DomainObjectPropertyType.REFERENCE,
          required: true,
          of: {
            name: 'Instructor',
            extends: DomainObjectVariant.DOMAIN_ENTITY,
          },
        },
      },
      decorations: {
        origin: null,
        alias: null,
        primary: null,
        unique: ['region', 'instructorRef'],
        updatable: [],
      },
    });
    const domainObjects = [genInstructor(), scopeUniqueOnRef];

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
          expect(code).toContain('isRefByPrimary({ of: Instructor })');
          expect(code).toContain('ConstraintError.throw(');
          expect(code).not.toContain('instructorDao');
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
          instructorRef: {
            name: 'instructorRef',
            type: DomainObjectPropertyType.REFERENCE,
            nullable: true,
            of: {
              name: 'Instructor',
              extends: DomainObjectVariant.DOMAIN_ENTITY,
            },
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
      const domainObjects = [genInstructor(), scopeLiteral, lessonSearch];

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
              "'instructor_uuid', lesson_search_scope.instructor_uuid",
            );
            expect(code).not.toContain('FROM instructor');
            expect(code).toMatchSnapshot();
          },
        );

        then('the nested literal casts to a by-primary ref', () => {
          const code = defineDaoUtilCastMethodCodeForDomainObject({
            domainObject: scopeLiteral,
            sqlSchemaRelationship: literalRelationship,
          });
          expect(code).toContain(
            'instructorRef: dbObject.instructor_uuid === null ? null : { uuid: dbObject.instructor_uuid }',
          );
          expect(code).toMatchSnapshot();
        });
      });
    },
  );

  given('[case2] an implicit uuid that points at an external entity', () => {
    const domainObjects = [genInstructor(), genScope({ refKind: 'IMPLICIT' })];

    when('[t0] relationships are defined', () => {
      const relationships = defineSqlSchemaRelationshipsForDomainObjects({
        domainObjects,
      });

      then('the column keeps its name, as a plain uuid with no fk', () => {
        const field = relationships[0]!.properties.find(
          (p) => p.domainObject?.name === 'instructorUuid',
        )!;
        expect(field.sqlSchema.name).toEqual('instructor_uuid');
        expect(field.sqlSchema.reference).toEqual(null);
        expect(field.sqlSchema.external?.domainObjectName).toEqual(
          'Instructor',
        );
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
        expect(schemaCode).not.toContain('prop.REFERENCES(instructor)');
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
          instructorUuids: {
            name: 'instructorUuids',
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
          domainObjects: [genInstructor(), scopeWithUuidArray],
        });

        then(
          'the column is a plain array, with no fk and no join table',
          () => {
            const field = relationships[0]!.properties.find(
              (p) => p.domainObject?.name === 'instructorUuids',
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
      name: 'InstructorDeployedEvent',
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

  given('[case3] an external entity that no internal entity references', () => {
    when('[t0] relationships are defined', () => {
      then('it is skipped and the set defines without error', () => {
        const relationships = defineSqlSchemaRelationshipsForDomainObjects({
          domainObjects: [genInstructor()],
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
            domainObjects: [genScope({ refKind: 'EXPLICIT' })],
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
        plainAttributeFix: '`instructorSlug: string`',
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
          'an explicit ref to it is refused, with the fix named',
          async () => {
            const error = await getError(async () =>
              defineSqlSchemaRelationshipsForDomainObjects({
                domainObjects: [
                  genInstructor({ primary }),
                  genScope({ refKind: 'EXPLICIT' }),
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

  given('[case8] an array of explicit refs to an external entity', () => {
    const scopeWithRefArray = new DomainObjectMetadata({
      name: 'LessonSearchScope',
      extends: DomainObjectVariant.DOMAIN_ENTITY,
      properties: {
        id: { name: 'id', type: DomainObjectPropertyType.NUMBER },
        uuid: { name: 'uuid', type: DomainObjectPropertyType.STRING },
        instructorRefs: {
          name: 'instructorRefs',
          type: DomainObjectPropertyType.ARRAY,
          of: {
            type: DomainObjectPropertyType.REFERENCE,
            of: {
              name: 'Instructor',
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
            domainObjects: [genInstructor(), scopeWithRefArray],
          }),
        );
        expect(error.message).toContain('found directly nested');
        expect(error.message).toMatchSnapshot();
      });
    });
  });

  given(
    '[case6b] an explicit ref and an implicit uuid that name one column',
    () => {
      const scopeWithBoth = new DomainObjectMetadata({
        name: 'LessonSearchScope',
        extends: DomainObjectVariant.DOMAIN_ENTITY,
        properties: {
          id: { name: 'id', type: DomainObjectPropertyType.NUMBER },
          uuid: { name: 'uuid', type: DomainObjectPropertyType.STRING },
          instructorRef: {
            name: 'instructorRef',
            type: DomainObjectPropertyType.REFERENCE,
            of: {
              name: 'Instructor',
              extends: DomainObjectVariant.DOMAIN_ENTITY,
            },
          },
          instructorUuid: {
            name: 'instructorUuid',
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
              domainObjects: [genInstructor(), scopeWithBoth],
            }),
          );
          expect(error.message).toContain('instructor_uuid');
          expect(error.message).toContain('instructorRef');
          expect(error.message).toContain('instructorUuid');
          expect(error.message).toMatchSnapshot();
        });
      });
    },
  );

  given('[case7] an internal entity, not external', () => {
    when('[t0] an explicit ref targets it', () => {
      then('the ref stays a foreign key, as before', () => {
        const relationships = defineSqlSchemaRelationshipsForDomainObjects({
          domainObjects: [
            genInstructor({ origin: null }),
            genScope({ refKind: 'EXPLICIT' }),
          ],
        });
        const scope = relationships.find(
          (r) => r.name.domainObject === 'LessonSearchScope',
        )!;
        const field = scope.properties.find(
          (p) => p.domainObject?.name === 'instructorRef',
        )!;
        expect(field.sqlSchema.name).toEqual('instructor_id');
        expect(field.sqlSchema.reference?.of.name).toEqual('Instructor');
        expect(field.sqlSchema.external).toEqual(null);
      });
    });
  });
});
