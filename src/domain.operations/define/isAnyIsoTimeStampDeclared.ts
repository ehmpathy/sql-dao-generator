import type { DomainObjectMetadata } from 'domain-objects-metadata';

import { isIsoTimeStampProperty } from './isIsoTimeStampProperty';

/**
 * .what = whether any domain object declares a field as an `IsoTimeStamp`
 * .why  = the cast for it imports iso-time, so the casts module includes it only when a consumer
 *         declares one, and a consumer that declares none need not install iso-time
 */
export const isAnyIsoTimeStampDeclared = (input: {
  domainObjects: DomainObjectMetadata[];
}): boolean =>
  input.domainObjects.some((domainObject) =>
    Object.values(domainObject.properties).some(isIsoTimeStampProperty),
  );
