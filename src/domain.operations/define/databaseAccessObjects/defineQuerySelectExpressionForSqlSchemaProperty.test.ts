import {
  DomainObjectPropertyType,
  DomainObjectVariant,
} from 'domain-objects-metadata';

import { SqlSchemaReferenceMethod } from '@/src/domain.objects/SqlSchemaReferenceMetadata';
import { SqlSchemaToDomainObjectRelationship } from '@/src/domain.objects/SqlSchemaToDomainObjectRelationship';

import { defineQuerySelectExpressionForSqlSchemaProperty } from './defineQuerySelectExpressionForSqlSchemaProperty';

describe('defineQuerySelectExpressionForSqlSchemaProperty', () => {
  it('should define the select expression correctly for a standard column-lookup property', () => {
    const expression = defineQuerySelectExpressionForSqlSchemaProperty({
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
    expect(expression).toEqual('train_engineer.social_security_number_hash');
  });
  describe('reference: implicit_by_uuid', () => {
    it('should define the select expression correctly for a solo IMPLICIT_BY_UUID reference', () => {
      const expression = defineQuerySelectExpressionForSqlSchemaProperty({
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
            name: {
              domainObject: 'TrainEngineer',
              sqlSchema: 'train_engineer',
            },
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
      expect(expression).toContain('SELECT train_engineer.uuid'); // should select the uuid
      expect(expression).toContain('FROM train_engineer'); // from the right table
      expect(expression).toContain(
        'WHERE train_engineer.id = train.lead_engineer_id',
      ); // filtered on the right id
      expect(expression).toContain('AS lead_engineer_uuid'); // with the correct output name
      expect(expression).toMatchSnapshot();
    });
    it('should define the select expression correctly for an array of IMPLICIT_BY_UUID references', () => {
      const expression = defineQuerySelectExpressionForSqlSchemaProperty({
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
            name: {
              domainObject: 'TrainEngineer',
              sqlSchema: 'train_engineer',
            },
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
      expect(expression).toContain(
        'SELECT COALESCE(array_agg(train_engineer.uuid',
      ); // should select an array of uuids, with coalesce to treat empty array
      expect(expression).toContain(
        'array_agg(train_engineer.uuid ORDER BY train_engineer_ref.array_order_index)',
      ); // should select them by persisted array order
      expect(expression).toContain('FROM train_engineer'); // from the right table
      expect(expression).toContain(
        'JOIN unnest(train.assigned_engineer_ids) WITH ORDINALITY',
      ); // using 'unnest' for performance gains,  using "ordinality" so that we can preserve persisted array_order_index
      expect(expression).toContain(
        'train_engineer_ref (id, array_order_index)',
      ); // name the unnested w/ ordinality table well
      expect(expression).toContain(
        'ON train_engineer.id = train_engineer_ref.id',
      ); // filtered on the right id
      expect(expression).toContain('AS assigned_engineer_uuids'); // with the correct output name
      expect(expression).toMatchSnapshot();
    });
  });
  describe('reference: direct_by_nesting', () => {
    it('should define the select expression correctly for a solo DIRECT_BY_NESTING reference', () => {
      const expression = defineQuerySelectExpressionForSqlSchemaProperty({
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
      expect(expression).toContain('SELECT json_build_object'); // should grab a json object
      expect(expression).toContain('FROM geocode'); // from the right table
      expect(expression).toContain(
        'WHERE geocode.id = train_located_event.geocode_id',
      ); // filtered on the right id
      expect(expression).toContain('AS geocode'); // with the correct output name
      expect(expression).toMatchSnapshot();
    });
    it('should define the select expression correctly for an array of DIRECT_BY_NESTING reference', () => {
      const expression = defineQuerySelectExpressionForSqlSchemaProperty({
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
      expect(expression).toContain('SELECT COALESCE('); // with coalesce to treat empty array
      expect(expression).toContain('json_build_object('); // should grab a json object
      expect(expression).toContain('FROM geocode'); // from the right table
      expect(expression).toContain(
        'JOIN unnest(train_located_event.geocode_ids) WITH ORDINALITY',
      ); // using 'unnest' for performance gains,  using "ordinality" so that we can preserve persisted array_order_index
      expect(expression).toContain('geocode_ref (id, array_order_index)'); // name the unnested w/ ordinality table well
      expect(expression).toContain('ON geocode.id = geocode_ref.id'); // filtered on the right id
      expect(expression).toContain('AS geocodes'); // with the correct output name
      expect(expression).toMatchSnapshot();
    });
    it('should define the select expression correctly for a solo DIRECT_BY_NESTING reference with its own solo DIRECT_BY_NESTING reference', () => {
      const expression = defineQuerySelectExpressionForSqlSchemaProperty({
        sqlSchemaName: 'invoice',
        sqlSchemaProperty: {
          name: 'line_item_id',
          isArray: false,
          isNullable: false,
          isUpdatable: false,
          isDatabaseGenerated: false,
          external: null,
          reference: {
            method: SqlSchemaReferenceMethod.DIRECT_BY_NESTING,
            of: {
              name: 'InvoiceLineItem',
              extends: DomainObjectVariant.DOMAIN_LITERAL,
            },
          },
        },
        domainObjectProperty: {
          name: 'lineItem',
          type: DomainObjectPropertyType.REFERENCE,
          of: {
            name: 'InvoiceLineItem',
            extends: DomainObjectVariant.DOMAIN_LITERAL,
          },
        },
        allSqlSchemaRelationships: [
          new SqlSchemaToDomainObjectRelationship({
            name: {
              domainObject: 'InvoiceLineItem',
              sqlSchema: 'invoice_line_item',
            },
            properties: [
              {
                domainObject: {
                  name: 'id',
                  type: DomainObjectPropertyType.NUMBER,
                },
                sqlSchema: {
                  name: 'id',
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
                  name: 'price',
                  type: DomainObjectPropertyType.REFERENCE,
                  of: {
                    name: 'Price',
                    extends: DomainObjectVariant.DOMAIN_LITERAL,
                  },
                },
                sqlSchema: {
                  name: 'price_id',
                  isArray: false,
                  isNullable: false,
                  isUpdatable: false,
                  isDatabaseGenerated: false,
                  external: null,
                  reference: {
                    method: SqlSchemaReferenceMethod.DIRECT_BY_NESTING,
                    of: {
                      name: 'Price',
                      extends: DomainObjectVariant.DOMAIN_LITERAL,
                    },
                  },
                },
              },
              {
                domainObject: {
                  name: 'title',
                  type: DomainObjectPropertyType.STRING,
                },
                sqlSchema: {
                  name: 'title',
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
          new SqlSchemaToDomainObjectRelationship({
            name: { domainObject: 'Price', sqlSchema: 'price' },
            properties: [
              {
                domainObject: {
                  name: 'amount',
                  type: DomainObjectPropertyType.NUMBER,
                },
                sqlSchema: {
                  name: 'amount',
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
                  name: 'currency',
                  type: DomainObjectPropertyType.ENUM,
                  of: ['USD'],
                },
                sqlSchema: {
                  name: 'currency',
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
      expect(expression).toContain('SELECT json_build_object'); // should grab a json object
      expect(expression).toContain(
        'FROM invoice_line_item WHERE invoice_line_item.id = invoice.line_item_id',
      ); // from the right table
      expect(expression).toContain(
        'FROM price WHERE price.id = invoice_line_item.price',
      ); // from the right table
      expect(expression).toContain('AS line_item'); // with the correct output name
      expect(expression).toMatchSnapshot();
    });
    it('should define the select expression correctly for a solo DIRECT_BY_NESTING reference with its own array DIRECT_BY_NESTING reference', () => {
      const expression = defineQuerySelectExpressionForSqlSchemaProperty({
        sqlSchemaName: 'invoice',
        sqlSchemaProperty: {
          name: 'line_item_id',
          isArray: false,
          isNullable: false,
          isUpdatable: false,
          isDatabaseGenerated: false,
          external: null,
          reference: {
            method: SqlSchemaReferenceMethod.DIRECT_BY_NESTING,
            of: {
              name: 'InvoiceLineItem',
              extends: DomainObjectVariant.DOMAIN_LITERAL,
            },
          },
        },
        domainObjectProperty: {
          name: 'lineItem',
          type: DomainObjectPropertyType.REFERENCE,
          of: {
            name: 'InvoiceLineItem',
            extends: DomainObjectVariant.DOMAIN_LITERAL,
          },
        },
        allSqlSchemaRelationships: [
          new SqlSchemaToDomainObjectRelationship({
            name: {
              domainObject: 'InvoiceLineItem',
              sqlSchema: 'invoice_line_item',
            },
            properties: [
              {
                domainObject: {
                  name: 'id',
                  type: DomainObjectPropertyType.NUMBER,
                },
                sqlSchema: {
                  name: 'id',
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
                  name: 'prices',
                  type: DomainObjectPropertyType.ARRAY,
                  of: {
                    type: DomainObjectPropertyType.REFERENCE,
                    of: {
                      name: 'Price',
                      extends: DomainObjectVariant.DOMAIN_LITERAL,
                    },
                  },
                },
                sqlSchema: {
                  name: 'price_ids',
                  isArray: true,
                  isNullable: false,
                  isUpdatable: false,
                  isDatabaseGenerated: false,
                  external: null,
                  reference: {
                    method: SqlSchemaReferenceMethod.DIRECT_BY_NESTING,
                    of: {
                      name: 'Price',
                      extends: DomainObjectVariant.DOMAIN_LITERAL,
                    },
                  },
                },
              },
              {
                domainObject: {
                  name: 'title',
                  type: DomainObjectPropertyType.STRING,
                },
                sqlSchema: {
                  name: 'title',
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
          new SqlSchemaToDomainObjectRelationship({
            name: { domainObject: 'Price', sqlSchema: 'price' },
            properties: [
              {
                domainObject: {
                  name: 'amount',
                  type: DomainObjectPropertyType.NUMBER,
                },
                sqlSchema: {
                  name: 'amount',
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
                  name: 'currency',
                  type: DomainObjectPropertyType.ENUM,
                  of: ['USD'],
                },
                sqlSchema: {
                  name: 'currency',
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
      expect(expression).toContain('SELECT json_build_object'); // should grab a json object
      expect(expression).toContain(
        'FROM view_invoice_line_item_current AS invoice_line_item WHERE invoice_line_item.id = invoice.line_item_id',
      ); // from the right table
      expect(expression).toContain('FROM price'); // from the right table
      expect(expression).toContain('ON price.id = price_ref.id'); // from the right table
      expect(expression).toContain('AS line_item'); // with the correct output name
      expect(expression).toMatchSnapshot();
    });
    it('should define the select expression correctly for a solo DIRECT_BY_NESTING reference with its own array IMPLICIT_BY_UUID reference', () => {
      const expression = defineQuerySelectExpressionForSqlSchemaProperty({
        sqlSchemaName: 'lead',
        sqlSchemaProperty: {
          name: 'lead_capture_id',
          isArray: false,
          isNullable: false,
          isUpdatable: false,
          isDatabaseGenerated: false,
          external: null,
          reference: {
            method: SqlSchemaReferenceMethod.DIRECT_BY_NESTING,
            of: {
              name: 'LeadCapture',
              extends: DomainObjectVariant.DOMAIN_LITERAL,
            },
          },
        },
        domainObjectProperty: {
          name: 'leadCapture',
          type: DomainObjectPropertyType.REFERENCE,
          of: {
            name: 'LeadCapture',
            extends: DomainObjectVariant.DOMAIN_LITERAL,
          },
        },
        allSqlSchemaRelationships: [
          new SqlSchemaToDomainObjectRelationship({
            name: {
              domainObject: 'LeadCapture',
              sqlSchema: 'lead_capture',
            },
            properties: [
              {
                domainObject: {
                  name: 'id',
                  type: DomainObjectPropertyType.NUMBER,
                },
                sqlSchema: {
                  name: 'id',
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
                  name: 'leadCaptureEventUuids',
                  type: DomainObjectPropertyType.ARRAY,
                  of: {
                    type: DomainObjectPropertyType.STRING,
                  },
                },
                sqlSchema: {
                  name: 'lead_capture_event_ids',
                  isArray: true,
                  isNullable: false,
                  isUpdatable: false,
                  isDatabaseGenerated: false,
                  external: null,
                  reference: {
                    method: SqlSchemaReferenceMethod.IMPLICIT_BY_UUID,
                    of: {
                      name: 'LeadCaptureEvent',
                      extends: DomainObjectVariant.DOMAIN_ENTITY,
                    },
                  },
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
          new SqlSchemaToDomainObjectRelationship({
            name: {
              domainObject: 'LeadCaptureEvent',
              sqlSchema: 'lead_capture_event',
            },
            properties: [
              {
                domainObject: {
                  name: 'id',
                  type: DomainObjectPropertyType.NUMBER,
                },
                sqlSchema: {
                  name: 'id',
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
                  name: 'uuid',
                  type: DomainObjectPropertyType.STRING,
                },
                sqlSchema: {
                  name: 'uuid',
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
                  name: 'occurredAt',
                  type: DomainObjectPropertyType.DATE,
                },
                sqlSchema: {
                  name: 'occurredAt',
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
      expect(expression).toContain('SELECT json_build_object'); // should grab a json object
      expect(expression).toContain('lead_capture_event_uuids'); // should grab the right key name
      expect(expression).toContain(
        'SELECT COALESCE(array_agg(lead_capture_event.uuid ORDER BY lead_capture_event_ref.array_order_index), array[]::uuid[])', // should grab the right value
      );
      expect(expression).toContain(
        'FROM view_lead_capture_current AS lead_capture WHERE lead_capture.id = lead.lead_capture_id',
      ); // from the right table
      expect(expression).toContain('FROM lead_capture_event'); // from the right table
      expect(expression).toContain(
        'ON lead_capture_event.id = lead_capture_event_ref.id',
      ); // from the right table
      expect(expression).toContain('AS lead_capture'); // with the correct output name
      expect(expression).toMatchSnapshot();
    });

    it('should define the select expression correctly for an array DIRECT_BY_NESTING reference with its own solo DIRECT_BY_NESTING reference', () => {
      const expression = defineQuerySelectExpressionForSqlSchemaProperty({
        sqlSchemaName: 'invoice',
        sqlSchemaProperty: {
          name: 'line_item_ids',
          isArray: true,
          isNullable: false,
          isUpdatable: false,
          isDatabaseGenerated: false,
          external: null,
          reference: {
            method: SqlSchemaReferenceMethod.DIRECT_BY_NESTING,
            of: {
              name: 'InvoiceLineItem',
              extends: DomainObjectVariant.DOMAIN_LITERAL,
            },
          },
        },
        domainObjectProperty: {
          name: 'lineItems',
          type: DomainObjectPropertyType.ARRAY,
          of: {
            type: DomainObjectPropertyType.REFERENCE,
            of: {
              name: 'InvoiceLineItem',
              extends: DomainObjectVariant.DOMAIN_LITERAL,
            },
          },
        },
        allSqlSchemaRelationships: [
          new SqlSchemaToDomainObjectRelationship({
            name: {
              domainObject: 'InvoiceLineItem',
              sqlSchema: 'invoice_line_item',
            },
            properties: [
              {
                domainObject: {
                  name: 'id',
                  type: DomainObjectPropertyType.NUMBER,
                },
                sqlSchema: {
                  name: 'id',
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
                  name: 'price',
                  type: DomainObjectPropertyType.REFERENCE,
                  of: {
                    name: 'Price',
                    extends: DomainObjectVariant.DOMAIN_LITERAL,
                  },
                },
                sqlSchema: {
                  name: 'price_id',
                  isArray: false,
                  isNullable: false,
                  isUpdatable: false,
                  isDatabaseGenerated: false,
                  external: null,
                  reference: {
                    method: SqlSchemaReferenceMethod.DIRECT_BY_NESTING,
                    of: {
                      name: 'Price',
                      extends: DomainObjectVariant.DOMAIN_LITERAL,
                    },
                  },
                },
              },
              {
                domainObject: {
                  name: 'title',
                  type: DomainObjectPropertyType.STRING,
                },
                sqlSchema: {
                  name: 'title',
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
          new SqlSchemaToDomainObjectRelationship({
            name: { domainObject: 'Price', sqlSchema: 'price' },
            properties: [
              {
                domainObject: {
                  name: 'amount',
                  type: DomainObjectPropertyType.NUMBER,
                },
                sqlSchema: {
                  name: 'amount',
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
                  name: 'currency',
                  type: DomainObjectPropertyType.ENUM,
                  of: ['USD'],
                },
                sqlSchema: {
                  name: 'currency',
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
              unique: { sqlSchema: null, domainObject: null },
            },
          }),
        ],
      });
      expect(expression).toContain('SELECT json_build_object'); // should grab a json object
      expect(expression).toContain('FROM invoice_line_item'); // from the right table
      expect(expression).toContain(
        'ON invoice_line_item.id = invoice_line_item_ref.id',
      );
      expect(expression).toContain(
        'FROM price WHERE price.id = invoice_line_item.price',
      ); // from the right table
      expect(expression).toContain('AS line_item'); // with the correct output name
      expect(expression).toMatchSnapshot();
    });

    describe('the json keys match the keys the nested cast reads', () => {
      // a nested literal `Seat`, which references entities two ways
      const seatRelationship = new SqlSchemaToDomainObjectRelationship({
        name: { domainObject: 'Seat', sqlSchema: 'seat' },
        properties: [
          {
            domainObject: {
              name: 'ownerRef',
              type: DomainObjectPropertyType.REFERENCE,
            },
            sqlSchema: {
              name: 'owner_id',
              isArray: false,
              isNullable: false,
              isUpdatable: false,
              isDatabaseGenerated: false,
              external: null,
              reference: {
                method: SqlSchemaReferenceMethod.DIRECT_BY_DECLARATION,
                of: {
                  name: 'Person',
                  extends: DomainObjectVariant.DOMAIN_ENTITY,
                },
              },
            },
          },
          {
            domainObject: {
              name: 'riderUuid',
              type: DomainObjectPropertyType.STRING,
            },
            sqlSchema: {
              name: 'rider_id',
              isArray: false,
              isNullable: false,
              isUpdatable: false,
              isDatabaseGenerated: false,
              external: null,
              reference: {
                method: SqlSchemaReferenceMethod.IMPLICIT_BY_UUID,
                of: {
                  name: 'Person',
                  extends: DomainObjectVariant.DOMAIN_ENTITY,
                },
              },
            },
          },
        ],
        decorations: {
          alias: { domainObject: null },
          unique: { sqlSchema: null, domainObject: null },
        },
      });
      const personRelationship = new SqlSchemaToDomainObjectRelationship({
        name: { domainObject: 'Person', sqlSchema: 'person' },
        properties: [],
        decorations: {
          alias: { domainObject: null },
          unique: { sqlSchema: null, domainObject: null },
        },
      });
      const expressionFor = (input: { isArray: boolean }) =>
        defineQuerySelectExpressionForSqlSchemaProperty({
          sqlSchemaName: 'train',
          sqlSchemaProperty: {
            name: input.isArray ? 'seat_ids' : 'seat_id',
            isArray: input.isArray,
            isNullable: false,
            isUpdatable: false,
            isDatabaseGenerated: false,
            external: null,
            reference: {
              method: SqlSchemaReferenceMethod.DIRECT_BY_NESTING,
              of: { name: 'Seat', extends: DomainObjectVariant.DOMAIN_LITERAL },
            },
          },
          domainObjectProperty: {
            name: input.isArray ? 'seats' : 'seat',
            type: DomainObjectPropertyType.REFERENCE,
            of: { name: 'Seat', extends: DomainObjectVariant.DOMAIN_LITERAL },
          },
          allSqlSchemaRelationships: [seatRelationship, personRelationship],
        });

      it('names a declared ref by its uuid key, in a solo nest', () => {
        const expression = expressionFor({ isArray: false });
        expect(expression).toContain("'owner_uuid',");
        expect(expression).not.toContain("'owner_id',");
      });

      it('names a declared ref by its uuid key, in an array nest', () => {
        const expression = expressionFor({ isArray: true });
        expect(expression).toContain("'owner_uuid',");
        expect(expression).not.toContain("'owner_id',");
      });

      it('names an implicit uuid ref by its domain name, in an array nest', () => {
        const expression = expressionFor({ isArray: true });
        expect(expression).toContain("'rider_uuid',");
        expect(expression).not.toContain("'rider_id',");
      });
    });
  });

  describe('reference: direct_by_declaration', () => {
    it('should define the select expression correctly for a solo DIRECT_BY_DECLARATION reference', () => {
      const expression = defineQuerySelectExpressionForSqlSchemaProperty({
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
      console.log(expression);
      expect(expression).toContain('SELECT carriage.uuid'); // should select the uuid
      expect(expression).toContain('FROM carriage'); // from the right table
      expect(expression).toContain(
        'WHERE carriage.id = carriage_cargo.carriage_id',
      ); // filtered on the right id
      expect(expression).toContain('AS carriage_uuid'); // with the correct output name
      expect(expression).toMatchSnapshot();
    });
  });
});
