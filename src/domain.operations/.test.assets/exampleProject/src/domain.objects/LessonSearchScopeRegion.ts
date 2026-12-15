import { DomainLiteral } from 'domain-objects';

/**
 * .what = a region a lesson search is scoped to; each part may be absent
 * .why  = a literal is unique on every field it has, so each nullable field is a nullable unique key.
 *         this is the shape of ehmpathy/sql-dao-generator#53
 */
export interface LessonSearchScopeRegion {
  id?: number;
  city: string | null;
  province: string;
  postal: string | null;
}
export class LessonSearchScopeRegion
  extends DomainLiteral<LessonSearchScopeRegion>
  implements LessonSearchScopeRegion {}
