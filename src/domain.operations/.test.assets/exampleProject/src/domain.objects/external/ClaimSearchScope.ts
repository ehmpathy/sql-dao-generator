import { DomainLiteral, type Ref } from 'domain-objects';

import type { Service } from './Service';

/**
 * .what = the region, and optionally the service, a claim search is scoped to
 */
export interface ClaimSearchScope {
  id?: number;
  uuid?: string;
  region: string;
  serviceRef: Ref<typeof Service> | null;
}
export class ClaimSearchScope
  extends DomainLiteral<ClaimSearchScope>
  implements ClaimSearchScope {}
