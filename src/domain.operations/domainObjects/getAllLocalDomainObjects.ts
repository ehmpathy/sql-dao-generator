import type { DomainObjectMetadata } from 'domain-objects-metadata';

/**
 * .what = gets the domain objects this service owns
 * .why  = an object with `static origin` is owned by another service, so only the rest get a table and a dao here
 */
export const getAllLocalDomainObjects = (input: {
  domainObjects: DomainObjectMetadata[];
}): DomainObjectMetadata[] =>
  input.domainObjects.filter(
    (domainObject) => !domainObject.decorations.origin,
  );
