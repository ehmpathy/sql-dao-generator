import { camelCase, snakeCase } from 'change-case';
import type { DomainObjectMetadata } from 'domain-objects-metadata';

import { GeneratedCodeFile } from '@/src/domain.objects/GeneratedCodeFile';
import type { SqlSchemaToDomainObjectRelationship } from '@/src/domain.objects/SqlSchemaToDomainObjectRelationship';
import { UnexpectedCodePathDetectedError } from '@/src/domain.operations/UnexpectedCodePathDetectedError';

import { defineSqlSchemaGeneratorCodeForDomainObject } from './defineSqlSchemaGeneratorCodeForDomainObject';
import { defineSqlSchemaViewDomainObjectHydrated } from './defineSqlSchemaViewDomainObjectHydrated';

/**
 * .what = defines the sql-schema-generator declaration files, per domain object, with their index
 * .why  = sql-schema-generator reads these files to build the schema
 * .note = [i001] the generator owns the full declaration set: one index that lists every domain object
 */
export const defineSqlSchemaGeneratorCodeFilesForDomainObjects = ({
  domainObjects,
  sqlSchemaRelationships,
}: {
  domainObjects: DomainObjectMetadata[];
  sqlSchemaRelationships: SqlSchemaToDomainObjectRelationship[];
}): GeneratedCodeFile[] => {
  // for each metadata, define a "code" file
  const objectsCodeFiles = domainObjects.map((domainObject) => {
    const sqlSchemaRelationship = sqlSchemaRelationships.find(
      (relationship) => relationship.name.domainObject === domainObject.name,
    );
    if (!sqlSchemaRelationship)
      throw new UnexpectedCodePathDetectedError({
        reason:
          'could not find sql-schema-relationship, for defining sql-schema-generator code files',
        domainObjectName: domainObject.name,
      });
    const content = defineSqlSchemaGeneratorCodeForDomainObject({
      domainObject,
      sqlSchemaRelationship,
    });
    return new GeneratedCodeFile({
      content,
      relpath: `${camelCase(domainObject.name)}.ts`,
    });
  });

  // for each metadata, define a hydrated view file
  const objectsHydratedViewFiles = domainObjects.map((domainObject) => {
    const sqlSchemaRelationship = sqlSchemaRelationships.find(
      (relationship) => relationship.name.domainObject === domainObject.name,
    );
    if (!sqlSchemaRelationship)
      throw new UnexpectedCodePathDetectedError({
        reason:
          'could not find sql-schema-relationship, for defining sql-schema-generator code files',
        domainObjectName: domainObject.name,
      });
    const content = defineSqlSchemaViewDomainObjectHydrated({
      domainObject,
      sqlSchemaRelationship,
      allSqlSchemaRelationships: sqlSchemaRelationships,
    });
    return new GeneratedCodeFile({
      content,
      relpath: `../sql/views/view_${snakeCase(domainObject.name)}_hydrated.sql`, // todo: define relpath against output dir
    });
  });

  // and define a root "index" file for the entities, to be used as an entry point
  const imports = domainObjects
    .map(
      (domainObject) =>
        `import { ${camelCase(domainObject.name)} } from './${camelCase(
          domainObject.name,
        )}.ts';`,
    )
    .sort();
  const indexContent = `
${imports.join('\n')}

/**
 * all of the domain objects which we want to create sql-schema-resources for with sql-schema-generator
 */
export const generateSqlSchemasFor = [
  ${domainObjects.map(({ name }) => `${camelCase(name)}`).join(',\n  ')},
];
  `.trim();
  // the one index lists every domain object; a consumer who wants a different blend names a different target dir
  const indexCodeFile = new GeneratedCodeFile({
    content: indexContent,
    relpath: 'index.ts',
  });

  // return all of the files
  return [indexCodeFile, ...objectsCodeFiles, ...objectsHydratedViewFiles];
};
