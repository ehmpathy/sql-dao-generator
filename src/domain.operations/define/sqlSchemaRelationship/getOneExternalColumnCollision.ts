import type { SqlSchemaToDomainObjectRelationship } from '@/src/domain.objects/SqlSchemaToDomainObjectRelationship';

/**
 * .what = finds one column name that a ref to an external entity shares with another field
 * .why  = an explicit `instructorRef` and an implicit `instructorUuid` both name the column `instructor_uuid`; the schema would carry two columns of one name
 * .note = yields null when no external column collides
 */
export const getOneExternalColumnCollision = (input: {
  properties: SqlSchemaToDomainObjectRelationship['properties'];
}): { sqlSchemaName: string; domainObjectFieldNames: string[] } | null => {
  const externalNames = input.properties
    .filter(({ sqlSchema }) => !!sqlSchema.external)
    .map(({ sqlSchema }) => sqlSchema.name);

  for (const sqlSchemaName of externalNames) {
    const sharers = input.properties.filter(
      ({ sqlSchema }) => sqlSchema.name === sqlSchemaName,
    );
    if (sharers.length > 1)
      return {
        sqlSchemaName,
        domainObjectFieldNames: sharers.map(
          ({ domainObject }) => domainObject?.name ?? sqlSchemaName,
        ),
      };
  }

  return null;
};
