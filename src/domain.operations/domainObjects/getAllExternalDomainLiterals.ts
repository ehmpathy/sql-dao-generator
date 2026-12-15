import {
  type DomainObjectMetadata,
  DomainObjectVariant,
} from 'domain-objects-metadata';

/**
 * .what = gets the domain literals that declare `static origin`
 * .why  = a literal is its values and has no owner to defer to, so each one is a refusal
 */
export const getAllExternalDomainLiterals = (input: {
  domainObjects: DomainObjectMetadata[];
}): DomainObjectMetadata[] =>
  input.domainObjects.filter(
    (domainObject) =>
      domainObject.extends === DomainObjectVariant.DOMAIN_LITERAL &&
      !!domainObject.decorations.origin,
  );
