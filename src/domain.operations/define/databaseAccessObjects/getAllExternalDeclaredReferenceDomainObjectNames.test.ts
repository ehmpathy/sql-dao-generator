import {
  DomainObjectMetadata,
  DomainObjectPropertyType,
  DomainObjectVariant,
} from 'domain-objects-metadata';
import { given, then, when } from 'test-fns';

import { defineSqlSchemaRelationshipsForDomainObjects } from '@/src/domain.operations/define/sqlSchemaRelationship/defineSqlSchemaRelationshipsForDomainObjects';

import { getAllExternalDeclaredReferenceDomainObjectNames } from './getAllExternalDeclaredReferenceDomainObjectNames';

const service = new DomainObjectMetadata({
  name: 'Service',
  extends: DomainObjectVariant.DOMAIN_ENTITY,
  properties: {
    uuid: { name: 'uuid', type: DomainObjectPropertyType.STRING },
    slug: { name: 'slug', type: DomainObjectPropertyType.STRING },
  },
  decorations: {
    origin: 'ehmpathy/svc-service',
    alias: null,
    primary: ['uuid'],
    unique: ['slug'],
    updatable: [],
  },
});

const genScope = (input: { uniqueKey: string }) =>
  new DomainObjectMetadata({
    name: 'LessonSearchScope',
    extends: DomainObjectVariant.DOMAIN_ENTITY,
    properties: {
      id: { name: 'id', type: DomainObjectPropertyType.NUMBER },
      uuid: { name: 'uuid', type: DomainObjectPropertyType.STRING },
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
      unique: [input.uniqueKey],
      updatable: [],
    },
  });

describe('getAllExternalDeclaredReferenceDomainObjectNames', () => {
  given('an entity with a declared ref to an external entity', () => {
    when('the ref is not in the unique key', () => {
      const [relationship] = defineSqlSchemaRelationshipsForDomainObjects({
        domainObjects: [service, genScope({ uniqueKey: 'region' })],
      });

      then('every-ref mode names the external target', () => {
        expect(
          getAllExternalDeclaredReferenceDomainObjectNames({
            sqlSchemaRelationship: relationship!,
            onlyInUniqueKey: false,
          }),
        ).toEqual(['Service']);
      });

      then('unique-key mode names none', () => {
        expect(
          getAllExternalDeclaredReferenceDomainObjectNames({
            sqlSchemaRelationship: relationship!,
            onlyInUniqueKey: true,
          }),
        ).toEqual([]);
      });
    });

    when('the ref is in the unique key', () => {
      const [relationship] = defineSqlSchemaRelationshipsForDomainObjects({
        domainObjects: [service, genScope({ uniqueKey: 'serviceRef' })],
      });

      then('unique-key mode names the external target', () => {
        expect(
          getAllExternalDeclaredReferenceDomainObjectNames({
            sqlSchemaRelationship: relationship!,
            onlyInUniqueKey: true,
          }),
        ).toEqual(['Service']);
      });
    });
  });
});
