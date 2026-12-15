import chalk from 'chalk';
import type { DomainObjectMetadata } from 'domain-objects-metadata';

/**
 * .what = casts an external domain object into the line `generate` prints for it
 * .why  = the line is the cli contract for a skipped object, so it lives in one place that a snapshot can lock
 */
export const asExternalDomainObjectReportLine = (input: {
  domainObject: DomainObjectMetadata;
}): string =>
  `  ${chalk.green('✔')} [EXTERNAL] ${input.domainObject.name}, owned by ${input.domainObject.decorations.origin}; no table, no dao`;
