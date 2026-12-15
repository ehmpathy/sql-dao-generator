import { DomainEntity } from 'domain-objects';

import type { SurfBreakRegion } from './SurfBreakRegion';

/**
 * .what = a surf break, identified by its region
 * .why  = an entity unique on a nested literal whose own fields may be null, so its dao calls the
 *         literal's findByUnique with a null field
 */
export interface SurfBreak {
  id?: number;
  uuid?: string;
  region: SurfBreakRegion;
  label: string;
}
export class SurfBreak
  extends DomainEntity<SurfBreak>
  implements SurfBreak
{
  public static primary = ['uuid'] as const;
  public static unique = ['region'] as const;
  public static updatable = ['label'];
}
