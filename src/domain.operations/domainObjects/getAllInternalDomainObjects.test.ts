import {
  DomainObjectMetadata,
  DomainObjectPropertyType,
  DomainObjectVariant,
} from 'domain-objects-metadata';
import { given, then, when } from 'test-fns';

import { getAllExternalDomainObjects } from './getAllExternalDomainObjects';
import { getAllInternalDomainObjects } from './getAllInternalDomainObjects';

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

describe('getAllInternalDomainObjects and getAllExternalDomainObjects', () => {
  given('an entity, an event, and an entity another team owns', () => {
    const internalEntity = gen({
      name: 'Lesson',
      extend: DomainObjectVariant.DOMAIN_ENTITY,
      origin: null,
    });
    const externalEntity = gen({
      name: 'Instructor',
      extend: DomainObjectVariant.DOMAIN_ENTITY,
      origin: 'surfschool/svc-instructor',
    });
    const externalEvent = gen({
      name: 'LessonCompletedEvent',
      extend: DomainObjectVariant.DOMAIN_EVENT,
      origin: 'surfschool/svc-instructor',
    });
    const domainObjects = [internalEntity, externalEntity, externalEvent];

    when('split by owner', () => {
      then('the internal list has only the object without an origin', () => {
        expect(getAllInternalDomainObjects({ domainObjects })).toEqual([
          internalEntity,
        ]);
      });

      then('the external list has the entity and the event', () => {
        expect(getAllExternalDomainObjects({ domainObjects })).toEqual([
          externalEntity,
          externalEvent,
        ]);
      });
    });
  });
});
