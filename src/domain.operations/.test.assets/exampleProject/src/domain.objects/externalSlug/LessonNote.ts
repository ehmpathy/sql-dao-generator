import { DomainEntity, type Ref } from 'domain-objects';

import type { Service } from './Service';

/**
 * .what = a note on lessons, which refs a service that is not keyed by uuid
 */
export interface LessonNote {
  id?: number;
  uuid?: string;
  text: string;
  serviceRef: Ref<typeof Service>;
}
export class LessonNote extends DomainEntity<LessonNote> implements LessonNote {
  public static primary = ['uuid'] as const;
  public static unique = ['text'] as const;
  public static updatable = [];
}
