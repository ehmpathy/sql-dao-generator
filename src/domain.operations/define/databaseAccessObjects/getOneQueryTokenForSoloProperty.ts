import { camelCase } from 'change-case';
import type { DomainObjectPropertyMetadata } from 'domain-objects-metadata';

import { SqlSchemaExternalMethod } from '@/src/domain.objects/SqlSchemaExternalMetadata';
import type { SqlSchemaPropertyMetadata } from '@/src/domain.objects/SqlSchemaPropertyMetadata';
import { SqlSchemaReferenceMethod } from '@/src/domain.objects/SqlSchemaReferenceMetadata';

/**
 * .what = the yesql token a query binds a solo key's value to
 * .why = one source for the token, so the equality and the null test of a key bind the same one
 */
export const getOneQueryTokenForSoloProperty = ({
  domainObjectProperty,
  sqlSchemaProperty,
}: {
  domainObjectProperty: DomainObjectPropertyMetadata;
  sqlSchemaProperty: SqlSchemaPropertyMetadata;
}): string => {
  // a ref to an external entity is written to its uuid column, under the key the query function takes
  if (sqlSchemaProperty.external?.method === SqlSchemaExternalMethod.EXPLICIT)
    return camelCase(sqlSchemaProperty.name);

  // a nested reference carries its id, under the sql name
  if (
    sqlSchemaProperty.reference?.method ===
    SqlSchemaReferenceMethod.DIRECT_BY_NESTING
  )
    return camelCase(sqlSchemaProperty.name);

  // a declared reference binds the uuid of the ref
  if (
    sqlSchemaProperty.reference?.method ===
    SqlSchemaReferenceMethod.DIRECT_BY_DECLARATION
  )
    return camelCase(domainObjectProperty.name.replace(/Ref$/, 'Uuid'));

  return domainObjectProperty.name;
};
