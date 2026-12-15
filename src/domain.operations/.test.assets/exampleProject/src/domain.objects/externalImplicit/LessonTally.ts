import { DomainEntity } from 'domain-objects';

/**
 * .what = a tally of lessons, which names its service by an implicit uuid
 */
export interface LessonTally {
  id?: number;
  uuid?: string;
  region: string;
  serviceUuid: string;
}
export class LessonTally
  extends DomainEntity<LessonTally>
  implements LessonTally
{
  public static primary = ['uuid'] as const;
  public static unique = ['region'] as const;
  public static updatable = [];
}
