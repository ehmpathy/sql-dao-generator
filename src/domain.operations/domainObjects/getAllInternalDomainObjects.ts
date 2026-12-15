import type { DomainObjectMetadata } from 'domain-objects-metadata';

/**
 * .what = gets the domain objects this team owns
 * .why  = an object with `static origin` is owned by another team, so only the rest get a table and a dao here
 */
export const getAllInternalDomainObjects = (input: {
  domainObjects: DomainObjectMetadata[];
}): DomainObjectMetadata[] =>
  input.domainObjects.filter(
    (domainObject) => !domainObject.decorations.origin,
  );
