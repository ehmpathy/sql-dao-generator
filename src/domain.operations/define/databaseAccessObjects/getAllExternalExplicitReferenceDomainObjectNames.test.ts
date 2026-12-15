import {
  DomainObjectMetadata,
  DomainObjectPropertyType,
  DomainObjectVariant,
} from 'domain-objects-metadata';
import { given, then, when } from 'test-fns';

import { defineSqlSchemaRelationshipsForDomainObjects } from '@/src/domain.operations/define/sqlSchemaRelationship/defineSqlSchemaRelationshipsForDomainObjects';

import { getAllExternalExplicitReferenceDomainObjectNames } from './getAllExternalExplicitReferenceDomainObjectNames';

const instructor = new DomainObjectMetadata({
  name: 'Instructor',
  extends: DomainObjectVariant.DOMAIN_ENTITY,
  properties: {
    uuid: { name: 'uuid', type: DomainObjectPropertyType.STRING },
    slug: { name: 'slug', type: DomainObjectPropertyType.STRING },
  },
  decorations: {
    origin: 'surfschool/svc-instructor',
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
      instructorRef: {
        name: 'instructorRef',
        type: DomainObjectPropertyType.REFERENCE,
        nullable: true,
        of: { name: 'Instructor', extends: DomainObjectVariant.DOMAIN_ENTITY },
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

describe('getAllExternalExplicitReferenceDomainObjectNames', () => {
  given('an entity with a declared ref to an external entity', () => {
    when('the ref is not in the unique key', () => {
      const [relationship] = defineSqlSchemaRelationshipsForDomainObjects({
        domainObjects: [instructor, genScope({ uniqueKey: 'region' })],
      });

      then('every-ref mode names the external target', () => {
        expect(
          getAllExternalExplicitReferenceDomainObjectNames({
            sqlSchemaRelationship: relationship!,
            onlyInUniqueKey: false,
          }),
        ).toEqual(['Instructor']);
      });

      then('unique-key mode names none', () => {
        expect(
          getAllExternalExplicitReferenceDomainObjectNames({
            sqlSchemaRelationship: relationship!,
            onlyInUniqueKey: true,
          }),
        ).toEqual([]);
      });
    });

    when('the ref is in the unique key', () => {
      const [relationship] = defineSqlSchemaRelationshipsForDomainObjects({
        domainObjects: [instructor, genScope({ uniqueKey: 'instructorRef' })],
      });

      then('unique-key mode names the external target', () => {
        expect(
          getAllExternalExplicitReferenceDomainObjectNames({
            sqlSchemaRelationship: relationship!,
            onlyInUniqueKey: true,
          }),
        ).toEqual(['Instructor']);
      });
    });
  });
});
