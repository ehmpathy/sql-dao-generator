import type { DomainObjectMetadata } from 'domain-objects-metadata';
import { ConstraintError } from 'helpful-errors';

import { getAllExternalDomainLiterals } from '@/src/domain.operations/domainObjects/getAllExternalDomainLiterals';
import { getAllLocalDomainObjects } from '@/src/domain.operations/domainObjects/getAllLocalDomainObjects';

import { defineSqlSchemaRelationshipForDomainObject } from './defineSqlSchemaRelationshipForDomainObject';

/**
 * .what = uses the full list of domain objects to define a relationship between each local DomainObject and its SqlSchema representation
 * .why  = a domain object owned by another service (`static origin`) gets no relationship, since it gets no table here; it stays in the full list, so a local object that points at it can see its owner
 */
export const defineSqlSchemaRelationshipsForDomainObjects = ({
  domainObjects,
}: {
  domainObjects: DomainObjectMetadata[];
}) => {
  // refuse a literal that declares an owner
  const [literalWithOrigin] = getAllExternalDomainLiterals({ domainObjects });
  if (literalWithOrigin)
    throw new ConstraintError(
      `a domain literal can not declare static origin. ${literalWithOrigin.name} declares origin '${literalWithOrigin.decorations.origin}', but a literal is a value with no identity, so each service that nests it persists its own copy. fix: remove \`static origin\` from ${literalWithOrigin.name}. to point at data another service owns, reference that service's entity via Ref<typeof X>.`,
      {
        domainObjectName: literalWithOrigin.name,
        origin: literalWithOrigin.decorations.origin,
      },
    );

  // define a relationship for each object this service owns
  return getAllLocalDomainObjects({ domainObjects }).map((domainObject) =>
    defineSqlSchemaRelationshipForDomainObject({
      domainObject,
      allDomainObjects: domainObjects,
    }),
  );
};
