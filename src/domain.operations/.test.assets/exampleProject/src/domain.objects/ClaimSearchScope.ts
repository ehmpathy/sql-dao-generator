import { DomainEntity } from 'domain-objects';

import type { ClaimSearchScopeRegion } from './ClaimSearchScopeRegion';

/**
 * .what = the scope a claim search runs in, identified by its region
 * .why  = an entity unique on a nested literal whose own fields may be null, so its dao calls the
 *         literal's findByUnique with a null field
 */
export interface ClaimSearchScope {
  id?: number;
  uuid?: string;
  region: ClaimSearchScopeRegion;
  label: string;
}
export class ClaimSearchScope
  extends DomainEntity<ClaimSearchScope>
  implements ClaimSearchScope
{
  public static primary = ['uuid'] as const;
  public static unique = ['region'] as const;
  public static updatable = ['label'];
}
