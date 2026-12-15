import { DomainEntity, type Ref } from 'domain-objects';

import type { Service } from './Service';

/**
 * .what = a note on claims, which refs a service that is not keyed by uuid
 */
export interface ClaimNote {
  id?: number;
  uuid?: string;
  text: string;
  serviceRef: Ref<typeof Service>;
}
export class ClaimNote extends DomainEntity<ClaimNote> implements ClaimNote {
  public static primary = ['uuid'] as const;
  public static unique = ['text'] as const;
  public static updatable = [];
}
