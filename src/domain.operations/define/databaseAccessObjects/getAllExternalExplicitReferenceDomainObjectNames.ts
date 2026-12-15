import { SqlSchemaExternalMethod } from '@/src/domain.objects/SqlSchemaExternalMetadata';
import type { SqlSchemaToDomainObjectRelationship } from '@/src/domain.objects/SqlSchemaToDomainObjectRelationship';

/**
 * .what = gets the names of the external domain objects a dao refs by declaration
 * .why  = a ref to an external entity is checked at the call (`isRefByPrimary`) and refused with `ConstraintError` when by-unique, so the dao must import both the check and the target's class
 * .note = `onlyInUniqueKey` narrows to the refs a find-by-unique reads
 */
export const getAllExternalExplicitReferenceDomainObjectNames = (input: {
  sqlSchemaRelationship: SqlSchemaToDomainObjectRelationship;
  onlyInUniqueKey: boolean;
}): string[] => [
  ...new Set(
    input.sqlSchemaRelationship.properties.flatMap(
      ({ domainObject, sqlSchema }) => {
        // an implicit uuid is a plain string, so it needs no check
        if (sqlSchema.external?.method !== SqlSchemaExternalMethod.EXPLICIT)
          return [];

        // a find-by-unique reads only the refs in its unique key
        const isInUniqueKey =
          !!input.sqlSchemaRelationship.decorations.unique.sqlSchema?.includes(
            sqlSchema.name,
          );
        if (input.onlyInUniqueKey && !isInUniqueKey) return [];

        return [sqlSchema.external.domainObjectName];
      },
    ),
  ),
];
