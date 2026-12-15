import { DomainLiteral, type Ref } from 'domain-objects';

import type { Service } from './Service';

/**
 * .what = the region, and optionally the service, a lesson search is scoped to
 */
export interface LessonSearchScope {
  id?: number;
  uuid?: string;
  region: string;
  serviceRef: Ref<typeof Service> | null;
}
export class LessonSearchScope
  extends DomainLiteral<LessonSearchScope>
  implements LessonSearchScope {}
