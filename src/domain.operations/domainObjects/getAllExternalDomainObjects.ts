import type { DomainObjectMetadata } from 'domain-objects-metadata';

/**
 * .what = gets the domain objects another service owns
 * .why  = they get no table and no dao here, and the generator reports each one
 */
export const getAllExternalDomainObjects = (input: {
  domainObjects: DomainObjectMetadata[];
}): DomainObjectMetadata[] =>
  input.domainObjects.filter(
    (domainObject) => !!domainObject.decorations.origin,
  );
