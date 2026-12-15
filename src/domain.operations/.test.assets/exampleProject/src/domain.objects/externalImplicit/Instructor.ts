import { DomainEntity } from 'domain-objects';

/**
 * .what = an instructor the lessons team does not own; its owner keeps the table
 */
export interface Instructor {
  uuid?: string;
  slug: string;
}
export class Instructor extends DomainEntity<Instructor> implements Instructor {
  public static origin = 'surfschool/svc-instructor';
  public static primary = ['uuid'] as const;
  public static unique = ['slug'] as const;
  public static updatable = [];
}
