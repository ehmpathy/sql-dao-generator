import { DomainEntity } from 'domain-objects';

/**
 * .what = a tally of lessons, which names its instructor by an implicit uuid
 */
export interface LessonTally {
  id?: number;
  uuid?: string;
  region: string;
  instructorUuid: string;
}
export class LessonTally
  extends DomainEntity<LessonTally>
  implements LessonTally
{
  public static primary = ['uuid'] as const;
  public static unique = ['region'] as const;
  public static updatable = [];
}
