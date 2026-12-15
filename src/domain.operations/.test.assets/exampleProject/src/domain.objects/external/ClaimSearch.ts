import { DomainEntity } from 'domain-objects';

import { ClaimSearchScope } from './ClaimSearchScope';

/**
 * .what = a search over claims, scoped to a region and optionally a service
 */
export interface ClaimSearch {
  id?: number;
  uuid?: string;
  slug: string;
  scope: ClaimSearchScope;
}
export class ClaimSearch
  extends DomainEntity<ClaimSearch>
  implements ClaimSearch
{
  public static primary = ['uuid'] as const;
  public static unique = ['slug'] as const;
  public static updatable = [];
  public static nested = { scope: ClaimSearchScope };
}
