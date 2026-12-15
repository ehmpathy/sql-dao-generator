import {
  DomainObjectMetadata,
  DomainObjectPropertyType,
  DomainObjectVariant,
} from 'domain-objects-metadata';
import { given, then, when } from 'test-fns';

import { getAllExternalDomainObjects } from './getAllExternalDomainObjects';
import { getAllLocalDomainObjects } from './getAllLocalDomainObjects';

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

describe('getAllLocalDomainObjects and getAllExternalDomainObjects', () => {
  given('an entity, an event, and an entity another service owns', () => {
    const local = gen({
      name: 'Lesson',
      extend: DomainObjectVariant.DOMAIN_ENTITY,
      origin: null,
    });
    const externalEntity = gen({
      name: 'Service',
      extend: DomainObjectVariant.DOMAIN_ENTITY,
      origin: 'ehmpathy/svc-service',
    });
    const externalEvent = gen({
      name: 'ServiceDeployedEvent',
      extend: DomainObjectVariant.DOMAIN_EVENT,
      origin: 'ehmpathy/svc-service',
    });
    const domainObjects = [local, externalEntity, externalEvent];

    when('split by owner', () => {
      then('the local list has only the object without an origin', () => {
        expect(getAllLocalDomainObjects({ domainObjects })).toEqual([local]);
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
