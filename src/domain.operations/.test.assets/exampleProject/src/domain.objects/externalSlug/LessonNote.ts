import { DomainEntity, type Ref } from 'domain-objects';

import type { Instructor } from './Instructor';

/**
 * .what = a note on lessons, which refs an instructor that is not keyed by uuid
 */
export interface LessonNote {
  id?: number;
  uuid?: string;
  text: string;
  instructorRef: Ref<typeof Instructor>;
}
export class LessonNote extends DomainEntity<LessonNote> implements LessonNote {
  public static primary = ['uuid'] as const;
  public static unique = ['text'] as const;
  public static updatable = [];
}
