import { DomainEntity } from 'domain-objects';

import { LessonSearchScope } from './LessonSearchScope';

/**
 * .what = a search over lessons, scoped to a region and optionally an instructor
 */
export interface LessonSearch {
  id?: number;
  uuid?: string;
  slug: string;
  scope: LessonSearchScope;
}
export class LessonSearch
  extends DomainEntity<LessonSearch>
  implements LessonSearch
{
  public static primary = ['uuid'] as const;
  public static unique = ['slug'] as const;
  public static updatable = [];
  public static nested = { scope: LessonSearchScope };
}
