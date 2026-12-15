import { DomainEntity } from 'domain-objects';

/**
 * .what = a tally of claims, which names its service by an implicit uuid
 */
export interface ClaimTally {
  id?: number;
  uuid?: string;
  region: string;
  serviceUuid: string;
}
export class ClaimTally
  extends DomainEntity<ClaimTally>
  implements ClaimTally
{
  public static primary = ['uuid'] as const;
  public static unique = ['region'] as const;
  public static updatable = [];
}
