import { DomainLiteral } from 'domain-objects';

/**
 * .what = a literal that wrongly declares origin; a literal is nested, so it has no table to leave out
 */
export interface Region {
  id?: number;
  uuid?: string;
  name: string;
}
export class Region extends DomainLiteral<Region> implements Region {
  public static origin = 'surfschool/svc-region';
}
