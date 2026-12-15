import { DomainEntity } from 'domain-objects';

import type { LessonSearchScopeRegion } from './LessonSearchScopeRegion';

/**
 * .what = the scope a lesson search runs in, identified by its region
 * .why  = an entity unique on a nested literal whose own fields may be null, so its dao calls the
 *         literal's findByUnique with a null field
 */
export interface LessonSearchScope {
  id?: number;
  uuid?: string;
  region: LessonSearchScopeRegion;
  label: string;
}
export class LessonSearchScope
  extends DomainEntity<LessonSearchScope>
  implements LessonSearchScope
{
  public static primary = ['uuid'] as const;
  public static unique = ['region'] as const;
  public static updatable = ['label'];
}
