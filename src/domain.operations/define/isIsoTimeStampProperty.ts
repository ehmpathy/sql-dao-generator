import {
  type DomainObjectPropertyMetadata,
  isNominalProperty,
} from 'domain-objects-metadata';

/**
 * .what = whether a domain object property is declared as the `IsoTimeStamp` nominal — an iso-8601 utc instant
 * .why  = the house rule declares an instant as `IsoTimeStamp`, never `Date`; both the reserved
 *         time columns and the casts must answer the same way, so one home owns the answer
 * .note = a nominal records its brand name, so a lookalike string type is never mistaken for it
 */
export const isIsoTimeStampProperty = (
  property: DomainObjectPropertyMetadata,
): boolean =>
  isNominalProperty(property) && property.of.name === 'IsoTimeStamp';
