import {
  DomainObjectMetadata,
  DomainObjectPropertyType,
  DomainObjectVariant,
} from 'domain-objects-metadata';

import { defineSqlSchemaRelationshipForDomainObject } from '@/src/domain.operations/define/sqlSchemaRelationship/defineSqlSchemaRelationshipForDomainObject';

import { defineDaoUpsertMethodCodeForDomainObject } from './defineDaoUpsertMethodCodeForDomainObject';

describe('defineDaoUpsertMethodCodeForDomainObject', () => {
  it('should look correct for simple literal', () => {
    // define what we're testing on
    const domainObject = new DomainObjectMetadata({
      name: 'Geocode',
      extends: DomainObjectVariant.DOMAIN_LITERAL,
      properties: {
        latitude: {
          name: 'latitude',
          type: DomainObjectPropertyType.NUMBER,
        },
        longitude: {
          name: 'longitude',
          type: DomainObjectPropertyType.NUMBER,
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
    const sqlSchemaRelationship = defineSqlSchemaRelationshipForDomainObject({
      domainObject,
      allDomainObjects: [domainObject],
    });

    // run it
    const code = defineDaoUpsertMethodCodeForDomainObject({
      domainObject,
      sqlSchemaRelationship,
      allSqlSchemaRelationships: [sqlSchemaRelationship],
    });

    // log an example
    expect(code).toContain('-- query_name = upsert_geocode'); // name of query
    expect(code).toContain(
      `
  FROM upsert_geocode(
    :latitude,
    :longitude
  )
    `.trim(),
    ); // calls upsert correctly
    expect(code).toContain(
      `
export const upsert = async (
  {
    geocode,
  }: {
    geocode: Geocode;
  },
  context: { dbConnection: DatabaseConnection } & VisualogicContext,
): Promise<HasMetadata<Geocode>>
      `.trim(),
    ); // defines fn correctly
    expect(code).toContain('await sqlQueryUpsertGeocode({');
    expect(code).toContain(
      `
    input: {
      latitude: geocode.latitude,
      longitude: geocode.longitude,
    }
      `.trim(),
    ); // defines inputs correctly

    // this literal declares no db-generated property, so it reads none back and imports no casts
    expect(code).not.toContain('asFromDatabase');
    expect(code).toMatchSnapshot();
  });
  it('should look correct for simple domain entity', () => {
    // define what we're testing on
    const domainObject = new DomainObjectMetadata({
      name: 'Carriage',
      extends: DomainObjectVariant.DOMAIN_ENTITY,
      properties: {
        id: {
          name: 'id',
          type: DomainObjectPropertyType.NUMBER,
          required: false,
        },
        uuid: {
          name: 'uuid',
          type: DomainObjectPropertyType.STRING,
          required: false,
        },
        cin: {
          name: 'cin',
          type: DomainObjectPropertyType.STRING,
          required: true,
        },
        carries: {
          name: 'carries',
          type: DomainObjectPropertyType.ENUM,
          of: ['PASSENGER', 'FREIGHT'],
          required: true,
        },
        capacity: {
          name: 'capacity',
          type: DomainObjectPropertyType.NUMBER,
          nullable: true,
        },
      },
      decorations: {
        origin: null,
        alias: null,
        primary: null,
        unique: ['cin'],
        updatable: ['capacity'],
      },
    });
    const sqlSchemaRelationship = defineSqlSchemaRelationshipForDomainObject({
      domainObject,
      allDomainObjects: [domainObject],
    });

    // run it
    const code = defineDaoUpsertMethodCodeForDomainObject({
      domainObject,
      sqlSchemaRelationship,
      allSqlSchemaRelationships: [sqlSchemaRelationship],
    });

    // log an example
    expect(code).toContain('-- query_name = upsert_carriage'); // name of query
    expect(code).toContain(
      `
  FROM upsert_carriage(
    :cin,
    :carries,
    :capacity
  )
    `.trim(),
    ); // calls upsert correctly
    expect(code).toContain(
      `
async (
  {
    carriage,
  }: {
    carriage: Carriage;
  },
  context: { dbConnection: DatabaseConnection } & VisualogicContext,
): Promise<HasMetadata<Carriage>>
      `.trim(),
    ); // defines fn correctly
    expect(code).toContain('await sqlQueryUpsertCarriage({');
    expect(code).toContain(
      `
    input: {
      cin: carriage.cin,
      carries: carriage.carries,
      capacity: carriage.capacity,
    }
      `.trim(),
    ); // defines inputs correctly

    // clamp: a nullable field is passed straight through. the sql input type already admits
    // null, so a hand-added `as` on it is never owed
    expect(code).not.toMatch(/capacity: carriage\.capacity as /);
    expect(code).not.toMatch(/input: \{[^}]*\bas\b[^}]*\}/);

    // `id` (bigserial) needs the number cast; `uuid` (varchar) stays a direct read. no DATE, so
    // the date member is never called — the negative checks the call, since the import is one symbol
    expect(code).toContain(
      'return new Carriage({ ...carriage, id: asFromDatabase.number(id), uuid })',
    );
    expect(code).toContain(
      "import { asFromDatabase } from '../.generated/casts';",
    );
    expect(code).not.toContain('asFromDatabase.date');
    expect(code).toMatchSnapshot();
  });
  it('should look correct for a simple domain entity with a custom alias', () => {
    // define what we're testing on
    const domainObject = new DomainObjectMetadata({
      name: 'AsyncTaskGrantWish',
      extends: DomainObjectVariant.DOMAIN_ENTITY,
      properties: {
        id: {
          name: 'id',
          type: DomainObjectPropertyType.NUMBER,
          required: false,
        },
        uuid: {
          name: 'uuid',
          type: DomainObjectPropertyType.STRING,
          required: false,
        },
        exid: {
          name: 'exid',
          type: DomainObjectPropertyType.STRING,
          required: true,
        },
      },
      decorations: {
        origin: null,
        alias: 'task',
        primary: null,
        unique: ['exid'],
        updatable: [],
      },
    });
    const sqlSchemaRelationship = defineSqlSchemaRelationshipForDomainObject({
      domainObject,
      allDomainObjects: [domainObject],
    });

    // run it
    const code = defineDaoUpsertMethodCodeForDomainObject({
      domainObject,
      sqlSchemaRelationship,
      allSqlSchemaRelationships: [sqlSchemaRelationship],
    });

    // log an example
    expect(code).toContain('-- query_name = upsert_async_task_grant_wish'); // name of query
    expect(code).toContain(
      `
  FROM upsert_async_task_grant_wish(
    `.trim(),
    ); // calls upsert correctly
    expect(code).toContain(
      `
async (
  {
    task,
  }: {
    task: AsyncTaskGrantWish;
  },
  context: { dbConnection: DatabaseConnection } & VisualogicContext,
): Promise<HasMetadata<AsyncTaskGrantWish>>
      `.trim(),
    ); // defines fn correctly
    expect(code).toContain('await sqlQueryUpsertAsyncTaskGrantWish');
    expect(code).toMatchSnapshot();
  });
  it('should return the exact autogenerated values that were defined on the domain entity', () => {
    // define what we're testing on
    const domainObject = new DomainObjectMetadata({
      name: 'Carriage',
      extends: DomainObjectVariant.DOMAIN_ENTITY,
      properties: {
        id: {
          name: 'id',
          type: DomainObjectPropertyType.NUMBER,
          required: false,
        },
        uuid: {
          name: 'uuid',
          type: DomainObjectPropertyType.STRING,
          required: false,
        },
        effectiveAt: {
          name: 'effectiveAt',
          type: DomainObjectPropertyType.DATE,
          required: false,
        },
        cin: {
          name: 'cin',
          type: DomainObjectPropertyType.STRING,
          required: true,
        },
        carries: {
          name: 'carries',
          type: DomainObjectPropertyType.ENUM,
          of: ['PASSENGER', 'FREIGHT'],
          required: true,
        },
        capacity: {
          name: 'capacity',
          type: DomainObjectPropertyType.NUMBER,
          nullable: true,
        },
      },
      decorations: {
        origin: null,
        alias: null,
        primary: null,
        unique: ['cin'],
        updatable: ['capacity'],
      },
    });
    const sqlSchemaRelationship = defineSqlSchemaRelationshipForDomainObject({
      domainObject,
      allDomainObjects: [domainObject],
    });

    // run it
    const code = defineDaoUpsertMethodCodeForDomainObject({
      domainObject,
      sqlSchemaRelationship,
      allSqlSchemaRelationships: [sqlSchemaRelationship],
    });

    // log an example
    expect(code).toContain('-- query_name = upsert_carriage'); // name of query
    expect(code).toContain('dgv.id, dgv.uuid, dgv.effective_at'); // name of query
    expect(code).toContain(
      `
  FROM upsert_carriage(
    :cin,
    :carries,
    :capacity
  )
    `.trim(),
    ); // calls upsert correctly
    expect(code).toContain(
      `
async (
  {
    carriage,
  }: {
    carriage: Carriage;
  },
  context: { dbConnection: DatabaseConnection } & VisualogicContext,
): Promise<HasMetadata<Carriage>>
      `.trim(),
    ); // defines fn correctly
    expect(code).toContain('await sqlQueryUpsertCarriage({');
    expect(code).toContain(
      `
    input: {
      cin: carriage.cin,
      carries: carriage.carries,
      capacity: carriage.capacity,
    }
      `.trim(),
    ); // defines inputs correctly
    expect(code).toContain('id, uuid, effective_at: effectiveAt');

    // upsert reads db-generated values off its own select, so each is cast; `uuid` (varchar) alone
    // stays a direct read
    expect(code).toContain(
      'return new Carriage({ ...carriage, id: asFromDatabase.number(id), uuid, effectiveAt: asFromDatabase.date(effectiveAt) })',
    );
    // .note = ONE statement, both casts — they share one module now, so a second statement from
    //         the same specifier would be the defect rather than the expectation
    expect(code).toContain(
      "import { asFromDatabase } from '../.generated/casts';",
    );
    expect(code).toMatchSnapshot();
  });
  it('should return a db-generated IsoTimeStamp metadata field through the isoTimeStamp cast', () => {
    // .why = the critipath of case=3: the upsert return reads each db-generated value off its own
    //        select, and an `IsoTimeStamp` field is declared a string, so a bare `Date` there is a defect
    const domainObject = new DomainObjectMetadata({
      name: 'Station',
      extends: DomainObjectVariant.DOMAIN_ENTITY,
      properties: {
        id: {
          name: 'id',
          type: DomainObjectPropertyType.NUMBER,
          required: false,
        },
        uuid: {
          name: 'uuid',
          type: DomainObjectPropertyType.STRING,
          required: false,
        },
        createdAt: {
          name: 'createdAt',
          type: DomainObjectPropertyType.NOMINAL,
          of: {
            name: 'IsoTimeStamp',
            primitive: DomainObjectPropertyType.STRING,
          },
          required: false,
        },
        callSign: {
          name: 'callSign',
          type: DomainObjectPropertyType.STRING,
          required: true,
        },
      },
      decorations: {
        origin: null,
        alias: null,
        primary: null,
        unique: ['callSign'],
        updatable: [],
      },
    });
    const sqlSchemaRelationship = defineSqlSchemaRelationshipForDomainObject({
      domainObject,
      allDomainObjects: [domainObject],
    });

    // run it
    const code = defineDaoUpsertMethodCodeForDomainObject({
      domainObject,
      sqlSchemaRelationship,
      allSqlSchemaRelationships: [sqlSchemaRelationship],
    });

    // the instant goes through the cast; `uuid` (varchar) stays a direct read
    expect(code).toContain(
      'return new Station({ ...station, id: asFromDatabase.number(id), uuid, createdAt: asFromDatabase.isoTimeStamp(createdAt) })',
    );
    expect(code).toContain(
      "import { asFromDatabase } from '../.generated/casts';",
    );
    expect(code).toMatchSnapshot();
  });
  it('should look correct for a domain event with a static referenced array', () => {
    // define what we're testing on
    const domainObject = new DomainObjectMetadata({
      name: 'TrainLocatedEvent',
      extends: DomainObjectVariant.DOMAIN_EVENT,
      properties: {
        id: {
          name: 'id',
          type: DomainObjectPropertyType.NUMBER,
          required: false,
        },
        trainUuid: {
          name: 'trainUuid',
          type: DomainObjectPropertyType.STRING,
          required: true,
        },
        occurredAt: {
          name: 'occurredAt',
          type: DomainObjectPropertyType.DATE,
          required: true,
        },
        geocodes: {
          name: 'geocodes',
          type: DomainObjectPropertyType.ARRAY,
          of: {
            type: DomainObjectPropertyType.REFERENCE,
            of: {
              name: 'Geocode',
              extends: DomainObjectVariant.DOMAIN_LITERAL,
            },
          },
          required: true,
        },
      },
      decorations: {
        origin: null,
        alias: null,
        primary: null,
        unique: ['trainUuid', 'occurredAt'],
        updatable: [],
      },
    });
    const sqlSchemaRelationship = defineSqlSchemaRelationshipForDomainObject({
      domainObject,
      allDomainObjects: [] as DomainObjectMetadata[],
    });

    // define property that gets referenced
    const geocodeSqlSchemaRelationship =
      defineSqlSchemaRelationshipForDomainObject({
        domainObject: new DomainObjectMetadata({
          name: 'Geocode',
          extends: DomainObjectVariant.DOMAIN_LITERAL,
          properties: {
            latitude: {
              name: 'latitude',
              type: DomainObjectPropertyType.NUMBER,
            },
            longitude: {
              name: 'longitude',
              type: DomainObjectPropertyType.NUMBER,
            },
          },
          decorations: {
            origin: null,
            alias: null,
            primary: null,
            unique: null,
            updatable: null,
          },
        }),
        allDomainObjects: [domainObject],
      });

    // run it
    const code = defineDaoUpsertMethodCodeForDomainObject({
      domainObject,
      sqlSchemaRelationship,
      allSqlSchemaRelationships: [
        sqlSchemaRelationship,
        geocodeSqlSchemaRelationship,
      ],
    });

    // log an example
    expect(code).toContain('-- query_name = upsert_train_located_event'); // name of query
    expect(code).toContain(
      `
  FROM upsert_train_located_event(
    :trainUuid,
    :occurredAt,
    :geocodeIds
  )
    `.trim(),
    ); // calls upsert correctly
    expect(code).toContain(
      `
async (
  {
    trainLocatedEvent,
  }: {
    trainLocatedEvent: TrainLocatedEvent;
  },
  context: { dbConnection: DatabaseConnection } & VisualogicContext,
): Promise<HasMetadata<TrainLocatedEvent>>
      `.trim(),
    ); // defines fn correctly
    expect(code).toContain('await sqlQueryUpsertTrainLocatedEvent({');
    expect(code).toContain(
      `
    input: {
      trainUuid: trainLocatedEvent.trainUuid,
      occurredAt: trainLocatedEvent.occurredAt,
      geocodeIds: await Promise.all(trainLocatedEvent.geocodes.map(async (geocode) => geocode.id ? geocode.id : (await geocodeDao.upsert({ geocode }, context)).id)),
    }
      `.trim(),
    ); // defines inputs correctly
    expect(code).toMatchSnapshot();
  });
  it('should look correct for domain entity with references, array and solo, implicit and direct', () => {
    // define what we're testing on
    const domainObject = new DomainObjectMetadata({
      name: 'Train',
      extends: DomainObjectVariant.DOMAIN_ENTITY,
      properties: {
        id: {
          name: 'id',
          type: DomainObjectPropertyType.NUMBER,
          required: false,
        },
        uuid: {
          name: 'uuid',
          type: DomainObjectPropertyType.STRING,
          required: false,
        },
        tin: {
          name: 'tin',
          type: DomainObjectPropertyType.STRING,
          required: true,
        },
        homeStationGeocode: {
          name: 'homeStationGeocode',
          type: DomainObjectPropertyType.REFERENCE,
          of: {
            name: 'Geocode',
            extends: DomainObjectVariant.DOMAIN_LITERAL,
          },
        },
        leadEngineerUuid: {
          name: 'leadEngineerUuid',
          type: DomainObjectPropertyType.STRING,
        },
        badges: {
          name: 'badges',
          type: DomainObjectPropertyType.ARRAY,
          of: {
            type: DomainObjectPropertyType.REFERENCE,
            of: {
              name: 'TrainBadge',
              extends: DomainObjectVariant.DOMAIN_LITERAL,
            },
          },
        },
        locomotiveUuids: {
          name: 'locomotiveUuids',
          type: DomainObjectPropertyType.ARRAY,
          of: {
            type: DomainObjectPropertyType.STRING,
          },
        },
      },
      decorations: {
        origin: null,
        alias: null,
        primary: null,
        unique: ['tin'],
        updatable: [
          'homeStation',
          'badges',
          'locomotiveUuids',
          'leadEngineerUuid',
        ],
      },
    });
    const sqlSchemaRelationship = defineSqlSchemaRelationshipForDomainObject({
      domainObject,
      allDomainObjects: [
        domainObject,
        { name: 'Locomotive', extends: DomainObjectVariant.DOMAIN_ENTITY },
        { name: 'TrainEngineer', extends: DomainObjectVariant.DOMAIN_ENTITY },
      ] as DomainObjectMetadata[],
    });

    // define property that gets referenced
    const geocodeSqlSchemaRelationship =
      defineSqlSchemaRelationshipForDomainObject({
        domainObject: new DomainObjectMetadata({
          name: 'Geocode',
          extends: DomainObjectVariant.DOMAIN_LITERAL,
          properties: {
            latitude: {
              name: 'latitude',
              type: DomainObjectPropertyType.NUMBER,
            },
            longitude: {
              name: 'longitude',
              type: DomainObjectPropertyType.NUMBER,
            },
          },
          decorations: {
            origin: null,
            alias: null,
            primary: null,
            unique: null,
            updatable: null,
          },
        }),
        allDomainObjects: [domainObject],
      });
    const badgeSqlSchemaRelationship =
      defineSqlSchemaRelationshipForDomainObject({
        domainObject: new DomainObjectMetadata({
          name: 'TrainBadge',
          extends: DomainObjectVariant.DOMAIN_LITERAL,
          properties: {
            name: {
              name: 'name',
              type: DomainObjectPropertyType.STRING,
            },
            description: {
              name: 'description',
              type: DomainObjectPropertyType.STRING,
            },
            rank: {
              name: 'rank',
              type: DomainObjectPropertyType.ENUM,
              of: ['GOLD', 'SILVER', 'BRONZE'],
            },
          },
          decorations: {
            origin: null,
            alias: null,
            primary: null,
            unique: null,
            updatable: null,
          },
        }),
        allDomainObjects: [domainObject],
      });
    const locomotiveSqlSchemaRelationship =
      defineSqlSchemaRelationshipForDomainObject({
        domainObject: new DomainObjectMetadata({
          name: 'Locomotive',
          extends: DomainObjectVariant.DOMAIN_ENTITY,
          properties: {
            uuid: { name: 'uuid', type: DomainObjectPropertyType.STRING },
          },
          decorations: {
            origin: null,
            alias: null,
            primary: null,
            unique: ['uuid'],
            updatable: [],
          },
        }),
        allDomainObjects: [domainObject],
      });
    const engineerSqlSchemaRelationship =
      defineSqlSchemaRelationshipForDomainObject({
        domainObject: new DomainObjectMetadata({
          name: 'TrainEngineer',
          extends: DomainObjectVariant.DOMAIN_ENTITY,
          properties: {
            uuid: { name: 'uuid', type: DomainObjectPropertyType.STRING },
          }, // domain entity reference, so we dont need to look at properties
          decorations: {
            origin: null,
            alias: null,
            primary: null,
            unique: ['uuid'],
            updatable: [],
          },
        }),
        allDomainObjects: [domainObject],
      });

    // run it
    const code = defineDaoUpsertMethodCodeForDomainObject({
      domainObject,
      sqlSchemaRelationship,
      allSqlSchemaRelationships: [
        sqlSchemaRelationship,
        geocodeSqlSchemaRelationship,
        badgeSqlSchemaRelationship,
        locomotiveSqlSchemaRelationship,
        engineerSqlSchemaRelationship,
      ],
    });

    // log an example
    expect(code).toContain('-- query_name = upsert_train'); // name of query
    expect(code).toContain(
      `
  FROM upsert_train(
    :tin,
    :homeStationGeocodeId,
    (SELECT id FROM train_engineer WHERE train_engineer.uuid = :leadEngineerUuid),
    :badgeIds,
    (
      SELECT COALESCE(array_agg(locomotive.id ORDER BY locomotive_ref.array_order_index), array[]::bigint[]) AS array_agg
      FROM locomotive
      JOIN unnest(:locomotiveUuids::uuid[]) WITH ORDINALITY
        AS locomotive_ref (uuid, array_order_index)
        ON locomotive.uuid = locomotive_ref.uuid
    )
  )
    `.trim(),
    ); // calls upsert correctly
    expect(code).toContain(
      `
async (
  {
    train,
  }: {
    train: Train;
  },
  context: { dbConnection: DatabaseConnection } & VisualogicContext,
): Promise<HasMetadata<Train>>
      `.trim(),
    ); // defines fn correctly
    expect(code).toContain('await sqlQueryUpsertTrain({');
    expect(code).toContain(
      `
    input: {
      tin: train.tin,
      homeStationGeocodeId: train.homeStationGeocode.id ? train.homeStationGeocode.id : (await geocodeDao.upsert({ geocode: train.homeStationGeocode }, context)).id,
      leadEngineerUuid: train.leadEngineerUuid,
      badgeIds: await Promise.all(train.badges.map(async (trainBadge) => trainBadge.id ? trainBadge.id : (await trainBadgeDao.upsert({ trainBadge }, context)).id)),
      locomotiveUuids: train.locomotiveUuids,
    }
      `.trim(),
    ); // defines inputs correctly
    expect(code).toMatchSnapshot();
  });
  it('should look correct for a domain entity with native primitive and enum array columns', () => {
    // native array columns (string[], enum[]) pass straight through as bind params — no join-table
    // id lookup, unlike a reference array
    const domainObject = new DomainObjectMetadata({
      name: 'SurfSpot',
      extends: DomainObjectVariant.DOMAIN_ENTITY,
      properties: {
        id: {
          name: 'id',
          type: DomainObjectPropertyType.NUMBER,
          required: false,
        },
        uuid: {
          name: 'uuid',
          type: DomainObjectPropertyType.STRING,
          required: false,
        },
        slug: {
          name: 'slug',
          type: DomainObjectPropertyType.STRING,
          required: true,
        },
        aliases: {
          name: 'aliases',
          type: DomainObjectPropertyType.ARRAY,
          of: { type: DomainObjectPropertyType.STRING },
          required: true,
        },
        swellWindows: {
          name: 'swellWindows',
          type: DomainObjectPropertyType.ARRAY,
          of: {
            type: DomainObjectPropertyType.ENUM,
            of: ['N', 'NW', 'W', 'SW', 'S'],
          },
          required: true,
        },
      },
      decorations: {
        origin: null,
        alias: null,
        primary: null,
        unique: ['slug'],
        updatable: [],
      },
    });
    const sqlSchemaRelationship = defineSqlSchemaRelationshipForDomainObject({
      domainObject,
      allDomainObjects: [domainObject],
    });

    // run it
    const code = defineDaoUpsertMethodCodeForDomainObject({
      domainObject,
      sqlSchemaRelationship,
      allSqlSchemaRelationships: [sqlSchemaRelationship],
    });

    // the native arrays bind directly (no id lookup), just like scalar columns
    expect(code).toContain('-- query_name = upsert_surf_spot');
    expect(code).toContain(
      `
  FROM upsert_surf_spot(
    :slug,
    :aliases,
    :swellWindows
  )
    `.trim(),
    );
    expect(code).toContain(
      `
    input: {
      slug: surfSpot.slug,
      aliases: surfSpot.aliases,
      swellWindows: surfSpot.swellWindows,
    }
      `.trim(),
    );
    // a native array is NOT a reference array — it must not be mapped to ids
    expect(code).not.toContain('aliasesIds');
    expect(code).not.toContain('swellWindowsIds');
    expect(code).toMatchSnapshot();
  });
});
