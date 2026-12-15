import { DomainLiteral, type Ref } from 'domain-objects';

import type { Instructor } from './Instructor';

/**
 * .what = the region, and optionally the instructor, a lesson search is scoped to
 */
export interface LessonSearchScope {
  id?: number;
  uuid?: string;
  region: string;
  instructorRef: Ref<typeof Instructor> | null;
}
export class LessonSearchScope
  extends DomainLiteral<LessonSearchScope>
  implements LessonSearchScope {}
