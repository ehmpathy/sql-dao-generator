import { camelCase, snakeCase } from 'change-case';
import {
  type DomainObjectMetadata,
  type DomainObjectPropertyMetadata,
  DomainObjectPropertyType,
  DomainObjectVariant,
  isReferenceProperty,
} from 'domain-objects-metadata';
import { isPresent } from 'type-fns';

import type { SqlSchemaPropertyMetadata } from '@/src/domain.objects/SqlSchemaPropertyMetadata';
import { SqlSchemaReferenceMethod } from '@/src/domain.objects/SqlSchemaReferenceMetadata';
import type { SqlSchemaToDomainObjectRelationship } from '@/src/domain.objects/SqlSchemaToDomainObjectRelationship';
import { UnexpectedCodePathDetectedError } from '@/src/domain.operations/UnexpectedCodePathDetectedError';

import { castDomainObjectNameToDaoName } from './castDomainObjectNameToDaoName';
import { defineOutputTypeOfFoundDomainObject } from './defineOutputTypeOfFoundDomainObject';
import {
  defineQueryFunctionInputExpressionForDomainObjectProperty,
  GetTypescriptCodeForPropertyContext,
} from './defineQueryFunctionInputExpressionForDomainObjectProperty';
import { defineQueryInputExpressionForSqlSchemaProperty } from './defineQueryInputExpressionForSqlSchemaProperty';
import { getAllExternalExplicitReferenceDomainObjectNames } from './getAllExternalExplicitReferenceDomainObjectNames';
import { getOneDbObjectKeyForProperty } from './getOneDbObjectKeyForProperty';
import { getOneQueryTokenForSoloProperty } from './getOneQueryTokenForSoloProperty';
import { getReferencedDomainObjectNames } from './getReferencedDomainObjectNames';

export enum FindByQueryType {
  ID = 'Id',
  UUID = 'Uuid',
  UNIQUE = 'Unique',
}

const getTypescriptTypeForDomainObjectProperty = ({
  domainObjectName,
  domainObjectProperty,
  sqlSchemaProperty,
}: {
  domainObjectName: string;
  domainObjectProperty: DomainObjectPropertyMetadata;
  sqlSchemaProperty: SqlSchemaPropertyMetadata;
}) => {
  if (domainObjectProperty.type === DomainObjectPropertyType.STRING)
    return 'string';
  if (domainObjectProperty.type === DomainObjectPropertyType.NUMBER)
    return 'number';
  if (domainObjectProperty.type === DomainObjectPropertyType.BOOLEAN)
    return 'boolean';
  if (domainObjectProperty.type === DomainObjectPropertyType.DATE)
    return 'Date';
  if (domainObjectProperty.type === DomainObjectPropertyType.ENUM)
    return `${domainObjectName}['${domainObjectProperty.name}']`;
  if (domainObjectProperty.type === DomainObjectPropertyType.REFERENCE) {
    // an external target has no `reference`, but its class is named all the same
    const referencedDomainObjectName =
      sqlSchemaProperty.reference?.of.name ??
      sqlSchemaProperty.external?.domainObjectName;
    if (!referencedDomainObjectName)
      throw new UnexpectedCodePathDetectedError({
        reason:
          'a ref has neither a reference nor an external target, so its class can not be named',
        domainObjectName,
        domainObjectPropertyName: domainObjectProperty.name,
      });
    // only use Ref<typeof ...> for domain entities; domain literals use the type directly
    if (
      isReferenceProperty(domainObjectProperty) &&
      domainObjectProperty.of.extends === DomainObjectVariant.DOMAIN_ENTITY
    ) {
      return `Ref<typeof ${referencedDomainObjectName}>`;
    }
    return referencedDomainObjectName;
  }
  if (domainObjectProperty.type === DomainObjectPropertyType.ARRAY) {
    // reference is guaranteed present here: a non-reference array in a unique key is rejected upstream at relationship construction (defineSqlSchemaRelationshipForDomainObject). this guards the invariant and narrows the nullable type
    if (!sqlSchemaProperty.reference)
      throw new UnexpectedCodePathDetectedError({
        reason:
          'unexpected non-reference array in a unique key; this should have been rejected at relationship construction',
        domainObjectName,
        domainObjectPropertyName: domainObjectProperty.name,
      });

    if (
      sqlSchemaProperty.reference.method ===
      SqlSchemaReferenceMethod.IMPLICIT_BY_UUID
    )
      return 'string[]';
    const referencedDomainObjectName = sqlSchemaProperty.reference.of.name;
    return `${referencedDomainObjectName}[]`;
  }
  throw new UnexpectedCodePathDetectedError({
    reason:
      'unsupported property type. could not get typescript type for domain object property',
    domainObjectName,
    domainObjectPropertyName: domainObjectProperty.name,
  }); // fail fast
};

/**
 * .what = whether a unique key field is declared nullable and is not an array
 * .why = only such a key accepts null in findByUnique; an array key reads null as an empty array, so it stays non-null
 */
const isNullableSoloKey = ({
  sqlSchemaProperty,
}: {
  sqlSchemaProperty: SqlSchemaPropertyMetadata;
}): boolean => sqlSchemaProperty.isNullable && !sqlSchemaProperty.isArray;

export const defineDaoFindByMethodCodeForDomainObject = ({
  domainObject,
  sqlSchemaRelationship,
  allSqlSchemaRelationships,
  findByQueryType,
}: {
  domainObject: DomainObjectMetadata;
  sqlSchemaRelationship: SqlSchemaToDomainObjectRelationship;
  allSqlSchemaRelationships: SqlSchemaToDomainObjectRelationship[];
  findByQueryType: FindByQueryType;
}) => {
  // define some useful constants
  const sqlSchemaName = sqlSchemaRelationship.name.sqlSchema;
  const hasCurrentView = sqlSchemaRelationship.properties.some(
    ({ sqlSchema: sqlSchemaProperty }) =>
      sqlSchemaProperty.isUpdatable || sqlSchemaProperty.isArray,
  );

  // define the dobj name to use in the input
  const dobjInputVarName =
    domainObject.decorations.alias ?? camelCase(domainObject.name);

  // define which external entities this method checks refs against
  const externalDeclaredReferenceDomainObjectNames =
    getAllExternalExplicitReferenceDomainObjectNames({
      sqlSchemaRelationship,
      onlyInUniqueKey: true,
    });

  // define which domain objects are referenced in this method
  const referencedDomainObjectNames = [
    ...new Set([
      domainObject.name, // the domain object itself is always referenced
      ...(findByQueryType === FindByQueryType.UNIQUE
        ? [
            ...getReferencedDomainObjectNames({ sqlSchemaRelationship }),
            ...externalDeclaredReferenceDomainObjectNames, // imported from the same source as the upsert, so the class the code names is always in scope
          ]
        : []),
    ]),
  ];

  // define the imports
  const hasSomeExternalExplicitReference =
    findByQueryType === FindByQueryType.UNIQUE &&
    externalDeclaredReferenceDomainObjectNames.length > 0;
  const hasSomeDirectDeclarationReference =
    hasSomeExternalExplicitReference ||
    sqlSchemaRelationship.properties.some(
      (property) =>
        property.sqlSchema.reference &&
        [SqlSchemaReferenceMethod.DIRECT_BY_DECLARATION].includes(
          property.sqlSchema.reference.method,
        ),
    );
  const hasDomainEntityReferenceInUniqueKey =
    findByQueryType === FindByQueryType.UNIQUE &&
    sqlSchemaRelationship.properties.some(
      (property) =>
        property.domainObject &&
        isReferenceProperty(property.domainObject) &&
        property.domainObject.of.extends ===
          DomainObjectVariant.DOMAIN_ENTITY &&
        sqlSchemaRelationship.decorations.unique.sqlSchema?.includes(
          property.sqlSchema.name,
        ),
    );
  const imports = [
    ...new Set([
      // always present imports
      `import { HasMetadata } from 'type-fns';`,
      `import { VisualogicContext } from 'visualogic';`,
      hasSomeDirectDeclarationReference && hasDomainEntityReferenceInUniqueKey
        ? `import { Ref, isRefByPrimary } from 'domain-objects';`
        : hasSomeDirectDeclarationReference
          ? `import { isRefByPrimary } from 'domain-objects';`
          : hasDomainEntityReferenceInUniqueKey
            ? `import { Ref } from 'domain-objects';`
            : '',
      hasSomeExternalExplicitReference
        ? `import { ConstraintError } from 'helpful-errors';`
        : '',
      '', // split module from relative imports
      "import { DatabaseConnection } from '$PATH_TO_DATABASE_CONNECTION';",
      `import { ${referencedDomainObjectNames
        .sort()
        .join(', ')} } from '$PATH_TO_DOMAIN_OBJECT';`,
      `import { sqlQueryFind${domainObject.name}By${findByQueryType} } from '$PATH_TO_GENERATED_SQL_QUERY_FUNCTIONS';`,
      "import { castFromDatabaseObject } from './castFromDatabaseObject';",
      ...sqlSchemaRelationship.properties
        .map((property) =>
          property.sqlSchema.reference &&
          [
            SqlSchemaReferenceMethod.DIRECT_BY_NESTING,
            SqlSchemaReferenceMethod.DIRECT_BY_DECLARATION,
          ].includes(property.sqlSchema.reference.method)
            ? property.sqlSchema.reference.of.name
            : null,
        )
        .filter(isPresent)
        .filter((nestedDomainObjectName) =>
          referencedDomainObjectNames.includes(nestedDomainObjectName),
        )
        .map((referencedDomainObjectName) => {
          const nameOfDaoToImport = castDomainObjectNameToDaoName(
            referencedDomainObjectName,
          );
          return `import { ${nameOfDaoToImport} } from '../${nameOfDaoToImport}';`;
        })
        .sort(),
    ]),
  ];

  // define the where conditions
  const whereConditions = (() => {
    if (findByQueryType === FindByQueryType.ID)
      return `${sqlSchemaName}.id = :id`;
    if (findByQueryType === FindByQueryType.UUID)
      return `${sqlSchemaName}.uuid = :uuid`;
    if (findByQueryType === FindByQueryType.UNIQUE) {
      const conditions =
        sqlSchemaRelationship.decorations.unique.sqlSchema?.map(
          (sqlSchemaPropertyName) => {
            const propertyRelationship = sqlSchemaRelationship.properties.find(
              ({ sqlSchema: sqlSchemaProperty }) =>
                sqlSchemaProperty.name === sqlSchemaPropertyName,
            );
            if (!propertyRelationship)
              throw new UnexpectedCodePathDetectedError({
                reason:
                  'could not find sqlSchemaRelationship for property, for where conditions in generating find by method',
                domainObjectName: domainObject.name,
                domainObjectPropertyName: camelCase(sqlSchemaPropertyName),
              }); // fail fast, this should never occur
            if (!propertyRelationship.domainObject)
              throw new UnexpectedCodePathDetectedError({
                reason:
                  'propertyRelationship.domainObject for property was not defined, for where conditions in generating find by method',
                domainObjectName: domainObject.name,
                domainObjectPropertyName: camelCase(sqlSchemaPropertyName),
              }); // fail fast, this should never occur
            const {
              domainObject: domainObjectProperty,
              sqlSchema: sqlSchemaProperty,
            } = propertyRelationship;
            const isDirectlyNestedDomainLiteral = Boolean(
              sqlSchemaProperty.reference,
            );
            const sourceTableAlias = isDirectlyNestedDomainLiteral
              ? `view_${sqlSchemaName}_current`
              : sqlSchemaName;
            const column = `${sourceTableAlias}.${sqlSchemaPropertyName}`;
            const equality = `${column} = ${defineQueryInputExpressionForSqlSchemaProperty(
              {
                sqlSchemaName,
                sqlSchemaProperty,
                domainObjectProperty,
                allSqlSchemaRelationships,
              },
            )}`;

            // a null key matches a null column, as the upsert does
            if (!isNullableSoloKey({ sqlSchemaProperty })) return equality;
            const queryToken = getOneQueryTokenForSoloProperty({
              domainObjectProperty,
              sqlSchemaProperty,
            });
            // `::text` types the token: pg refuses a bare `:x IS null`; sql-code-generator reads the cast as a null test
            return `(${equality} OR (${column} IS null AND :${queryToken}::text IS null))`;
          },
        );
      if (!conditions)
        throw new UnexpectedCodePathDetectedError({
          reason: 'no conditions found for a findByUnique query',
          domainObjectName: domainObject.name,
        }); // should not reach here, fail fast
      return `
1=1
  ${conditions.map((condition) => `  AND ${condition}`).join('\n  ')}
      `.trim();
    }
    throw new UnexpectedCodePathDetectedError({
      reason: 'unexpected FindByQueryType',
      domainObjectName: domainObject.name,
    }); // should not reach here, fail fast
  })();

  // define the function parameters (w/ types)
  const parameters: { [index: string]: string } = (() => {
    if (findByQueryType === FindByQueryType.ID) return { id: 'number' };
    if (findByQueryType === FindByQueryType.UUID) return { uuid: 'string' };
    if (findByQueryType === FindByQueryType.UNIQUE) {
      const conditions =
        sqlSchemaRelationship.decorations.unique.sqlSchema?.map(
          (sqlSchemaPropertyName) => {
            const propertyRelationship = sqlSchemaRelationship.properties.find(
              ({ sqlSchema: sqlSchemaProperty }) =>
                sqlSchemaProperty.name === sqlSchemaPropertyName,
            );
            if (!propertyRelationship)
              throw new UnexpectedCodePathDetectedError({
                reason:
                  'could not find sqlSchemaRelationship for property, for parameters in generating find by method',
                domainObjectName: domainObject.name,
                domainObjectPropertyName: camelCase(sqlSchemaPropertyName),
              }); // fail fast, this should never occur
            if (!propertyRelationship.domainObject)
              throw new UnexpectedCodePathDetectedError({
                reason:
                  'propertyRelationship.domainObject for property was not defined, for parameters in generating find by method',
                domainObjectName: domainObject.name,
                domainObjectPropertyName: camelCase(sqlSchemaPropertyName),
              }); // fail fast, this should never occur
            const {
              domainObject: domainObjectProperty,
              sqlSchema: sqlSchemaProperty,
            } = propertyRelationship;
            const typeOfProperty = getTypescriptTypeForDomainObjectProperty({
              domainObjectProperty,
              sqlSchemaProperty,
              domainObjectName: domainObject.name,
            });
            return {
              [domainObjectProperty.name]: isNullableSoloKey({
                sqlSchemaProperty,
              })
                ? `${typeOfProperty} | null`
                : typeOfProperty,
            };
          },
        );
      if (!conditions)
        throw new UnexpectedCodePathDetectedError({
          reason: 'no conditions found for a findByUnique query',
          domainObjectName: domainObject.name,
        }); // should not reach here, fail fast
      return conditions.reduce((mergedConditions, thisCondition) => ({
        ...mergedConditions,
        ...thisCondition,
      }));
    }
    throw new UnexpectedCodePathDetectedError({
      reason: 'unexpected FindByQueryType',
      domainObjectName: domainObject.name,
    }); // should not reach here, fail fast
  })();

  // define the typescriptInputExpressions
  const queryFunctionInputExpressions: string[] = (() => {
    if (findByQueryType === FindByQueryType.ID) return ['id'];
    if (findByQueryType === FindByQueryType.UUID) return ['uuid'];
    if (findByQueryType === FindByQueryType.UNIQUE) {
      const conditions =
        sqlSchemaRelationship.decorations.unique.sqlSchema?.map(
          (sqlSchemaPropertyName) => {
            const propertyRelationship = sqlSchemaRelationship.properties.find(
              ({ sqlSchema: sqlSchemaProperty }) =>
                sqlSchemaProperty.name === sqlSchemaPropertyName,
            );
            if (!propertyRelationship)
              throw new UnexpectedCodePathDetectedError({
                reason:
                  'could not find sqlSchemaRelationship for property, for  query fn input expressions  in generating find by method',
                domainObjectName: domainObject.name,
                domainObjectPropertyName: camelCase(sqlSchemaPropertyName),
              }); // fail fast, this should never occur
            if (!propertyRelationship.domainObject)
              throw new UnexpectedCodePathDetectedError({
                reason:
                  'propertyRelationship.domainObject for property was not defined, for query fn input expressions in generating find by method',
                domainObjectName: domainObject.name,
                domainObjectPropertyName: camelCase(sqlSchemaPropertyName),
              }); // fail fast, this should never occur
            const {
              domainObject: domainObjectProperty,
              sqlSchema: sqlSchemaProperty,
            } = propertyRelationship;
            return defineQueryFunctionInputExpressionForDomainObjectProperty({
              domainObjectName: domainObject.name,
              dobjInputVarName,
              sqlSchemaProperty,
              domainObjectProperty,
              allSqlSchemaRelationships,
              context: GetTypescriptCodeForPropertyContext.FOR_FIND_BY_QUERY,
            });
          },
        );
      if (!conditions)
        throw new UnexpectedCodePathDetectedError({
          reason: 'no conditions found for a findByUnique query',
          domainObjectName: domainObject.name,
        }); // should not reach here, fail fast
      return conditions;
    }
    throw new UnexpectedCodePathDetectedError({
      reason: 'unexpected FindByQueryType',
      domainObjectName: domainObject.name,
    }); // should not reach here, fail fast
  })();

  // define the output type
  const outputType = defineOutputTypeOfFoundDomainObject(domainObject);

  // define whether there was a directly nested  dobjs
  const hasReferenceInUniqueKey = sqlSchemaRelationship.properties.some(
    (property) =>
      property.sqlSchema.reference &&
      sqlSchemaRelationship.decorations.unique.sqlSchema?.includes(
        property.sqlSchema.name,
      ),
  );

  // define the content
  const code = `
${imports.join('\n')}

export const sql = \`
  -- query_name = find_${sqlSchemaName}_by_${snakeCase(findByQueryType)}
  SELECT
    ${sqlSchemaRelationship.properties
      .map(
        ({
          domainObject: domainObjectProperty,
          sqlSchema: sqlSchemaProperty,
        }) => {
          // .note = the query names this column and the cast reads it via one shared rule; a
          //         divergence would be a silent string mismatch no type-checker catches
          const dbObjectKey = getOneDbObjectKeyForProperty({
            sqlSchemaProperty,
            domainObjectProperty,
          });
          return dbObjectKey ? `${sqlSchemaName}.${dbObjectKey}` : null;
        },
      )
      .filter(isPresent)
      .join(',\n    ')}
  ${[
    `FROM view_${sqlSchemaName}_hydrated AS ${sqlSchemaName}`,
    hasReferenceInUniqueKey && findByQueryType === FindByQueryType.UNIQUE
      ? hasCurrentView
        ? `JOIN view_${sqlSchemaName}_current ON ${sqlSchemaName}.id = view_${sqlSchemaName}_current.id`
        : `JOIN ${sqlSchemaName} as view_${sqlSchemaName}_current ON ${sqlSchemaName}.id = view_${sqlSchemaName}_current.id` // todo: upgrade schemas to always supply a "current" view && _static table
      : null,
  ]
    .filter(isPresent)
    .join('\n  ')}
  WHERE ${whereConditions};
\`;

export const findBy${findByQueryType} = async (
  {
    ${Object.keys(parameters).join(',\n    ')},
  }: {
    ${Object.entries(parameters)
      .map((entry) => `${entry[0]}: ${entry[1]}`)
      .join(';\n    ')};
  },
  context: { dbConnection: DatabaseConnection } & VisualogicContext,
): Promise<${outputType} | null> => {
  const results = await sqlQueryFind${domainObject.name}By${findByQueryType}({
    dbExecute: context.dbConnection.query,
    logDebug: context.log.debug,
    input: {
      ${queryFunctionInputExpressions.join(',\n      ')},
    },
  });
  const [dbObject, ...moreDbObjects] = results;
  if (moreDbObjects.length) throw new Error('expected only one db object for this query');
  if (!dbObject) return null;
  return castFromDatabaseObject(dbObject);
};

`.trim();

  // return the code
  return code;
};
