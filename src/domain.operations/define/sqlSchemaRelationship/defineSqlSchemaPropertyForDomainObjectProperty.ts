import { camelCase, pascalCase, snakeCase } from 'change-case';
import {
  type DomainObjectMetadata,
  type DomainObjectPropertyMetadata,
  DomainObjectPropertyType,
} from 'domain-objects-metadata';
import { ConstraintError } from 'helpful-errors';

import type { SqlSchemaExternalMetadata } from '@/src/domain.objects/SqlSchemaExternalMetadata';
import { SqlSchemaPropertyMetadata } from '@/src/domain.objects/SqlSchemaPropertyMetadata';
import { SqlSchemaReferenceMethod } from '@/src/domain.objects/SqlSchemaReferenceMetadata';
import { UnexpectedCodePathDetectedError } from '@/src/domain.operations/UnexpectedCodePathDetectedError';
import { UserInputError } from '@/src/domain.operations/UserInputError';

import { asExternalMethodFromReferenceMethod } from './asExternalMethodFromReferenceMethod';
import { defineDatabaseGeneratedSqlSchemaPropertiesForDomainObject } from './defineDatabaseGeneratedPropertiesForDomainObject';
import { defineSqlSchemaReferenceForDomainObjectProperty } from './defineSqlSchemaReferenceForDomainObjectProperty';

export const defineSqlSchemaPropertyForDomainObjectProperty = ({
  property,
  domainObject,
  allDomainObjects,
}: {
  property: DomainObjectPropertyMetadata;
  domainObject: DomainObjectMetadata;
  allDomainObjects: DomainObjectMetadata[];
}): SqlSchemaPropertyMetadata => {
  // sanity check that property name is in camel case
  if (camelCase(property.name) !== property.name)
    throw new UserInputError({
      reason: 'property names must be camel case',
      domainObjectName: domainObject.name,
      domainObjectPropertyName: property.name,
    });

  // sanity check that this is not called for a database generated property (since that should be handled elsewhere)
  const databaseGeneratedProperties =
    defineDatabaseGeneratedSqlSchemaPropertiesForDomainObject({ domainObject });
  if (
    databaseGeneratedProperties
      .map(({ name }) => name)
      .includes(snakeCase(property.name))
  )
    throw new UnexpectedCodePathDetectedError({
      reason:
        '`defineSqlSchemaPropertyForDomainObjectProperty was called for an db-generated property',
      domainObjectName: domainObject.name,
      domainObjectPropertyName: property.name,
    });

  // define data about this property
  const isUpdatable =
    domainObject.decorations.updatable?.includes(property.name) ?? false;
  const isNullable = !!property.nullable;
  const isArray = property.type === DomainObjectPropertyType.ARRAY;

  // determine if this is a reference of another domain object
  const referenceOfAny = defineSqlSchemaReferenceForDomainObjectProperty({
    property,
    domainObject,
    allDomainObjects,
  });

  // determine whether the target is owned by another service; if so, there is no table to reference
  const referencedExternalDomainObject =
    allDomainObjects.find(
      (candidate) =>
        candidate.name === referenceOfAny?.of.name &&
        !!candidate.decorations?.origin,
    ) ?? null;
  const externalOrigin =
    referencedExternalDomainObject?.decorations?.origin ?? null;
  const external: SqlSchemaExternalMetadata | null =
    referenceOfAny && referencedExternalDomainObject && externalOrigin
      ? {
          method: asExternalMethodFromReferenceMethod({
            method: referenceOfAny.method,
          }),
          domainObjectName: referencedExternalDomainObject.name,
          origin: externalOrigin,
        }
      : null;

  // a declared ref to an external entity persists the target's uuid alone, so the target must be keyed by it
  const isDeclaredReference =
    referenceOfAny?.method === SqlSchemaReferenceMethod.DIRECT_BY_DECLARATION;
  const externalPrimary =
    referencedExternalDomainObject?.decorations.primary ?? null;
  const isExternalKeyedByUuid =
    externalPrimary?.length === 1 && externalPrimary[0] === 'uuid';
  if (external && isDeclaredReference && !isExternalKeyedByUuid) {
    const plainAttributeFix =
      externalPrimary?.length === 1
        ? `persist the ${externalPrimary[0]} in a plain attribute, \`${camelCase(property.name.replace(/Ref$/, ''))}${pascalCase(externalPrimary[0]!)}: string\`, in place of the ref`
        : 'persist the key in a plain attribute in place of the ref';
    throw new ConstraintError(
      `${domainObject.name}.${property.name} references ${external.domainObjectName}, an external entity whose primary key is ${JSON.stringify(externalPrimary)}, not ['uuid']. a ref to an external entity is persisted by its global uuid alone, so the target must be keyed by uuid. fix: declare \`static primary = ['uuid'] as const\` on ${external.domainObjectName} if its owner keys it by uuid, or ${plainAttributeFix}.`,
      {
        domainObjectName: domainObject.name,
        domainObjectPropertyName: property.name,
        referencedDomainObjectName: external.domainObjectName,
        primary: externalPrimary,
      },
    );
  }
  const reference = external ? null : referenceOfAny;

  // define the schema property name
  const schemaPropertyName = (() => {
    const baseSchemaPropertyName = snakeCase(property.name);
    if (external && isDeclaredReference)
      return `${baseSchemaPropertyName.replace(/_ref$/, '')}_uuid`; // a plain uuid column, since the target has no table here
    if (external) return baseSchemaPropertyName; // an implicit uuid is already a plain uuid column
    if (reference) {
      if (isArray) {
        if (reference.method === SqlSchemaReferenceMethod.DIRECT_BY_NESTING)
          return `${baseSchemaPropertyName.replace(/s$/, '')}_ids`; // suffix w/ ids, since its an array of fks
        if (reference.method === SqlSchemaReferenceMethod.DIRECT_BY_DECLARATION)
          return `${baseSchemaPropertyName.replace(/_refs$/, '')}_ids`; // suffix w/ ids, since its an array of fks
        if (reference.method === SqlSchemaReferenceMethod.IMPLICIT_BY_UUID)
          return `${baseSchemaPropertyName.replace(/_uuids$/, '')}_ids`; // suffix w/ ids, since its an array of fks
      }
      if (reference.method === SqlSchemaReferenceMethod.DIRECT_BY_NESTING)
        return `${baseSchemaPropertyName}_id`; // suffix w/ id, since its a fk
      if (reference.method === SqlSchemaReferenceMethod.DIRECT_BY_DECLARATION)
        return `${baseSchemaPropertyName.replace(/_ref$/, '')}_id`; // suffix w/ id, since its a fk
      if (reference.method === SqlSchemaReferenceMethod.IMPLICIT_BY_UUID)
        return `${baseSchemaPropertyName.replace(/_uuid$/, '')}_id`; // suffix w/ id, since its a fk
    }
    return baseSchemaPropertyName; // otherwise, its just the regular name, no modifications
  })();

  return new SqlSchemaPropertyMetadata({
    name: schemaPropertyName,
    isUpdatable,
    isNullable,
    isArray,
    isDatabaseGenerated: false, // this method is only called for properties that are not database generated (as checked above)
    reference,
    external,
  });
};
