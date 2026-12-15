import { DomainEntity } from 'domain-objects';

/**
 * .what = an instructor its owner keys by slug, not by uuid
 */
export interface Instructor {
  slug: string;
  name: string;
}
export class Instructor extends DomainEntity<Instructor> implements Instructor {
  public static origin = 'instructor-roster';
  public static primary = ['slug'] as const;
  public static unique = ['name'] as const;
  public static updatable = [];
}
