import { HasMetadata } from 'type-fns';

import { LessonSearchScopeRegion } from '../../../domain';
import { SqlQueryFindLessonSearchScopeRegionByIdOutput as SqlQueryFindLessonSearchScopeRegionByIdOutputStrict } from '../.generated/types';
import type { AsJsonFromDbObject } from '../.generated/casts';
import { asFromDatabase } from '../.generated/casts';

export type { SqlQueryFindLessonSearchScopeRegionByIdOutputStrict };

export type SqlQueryFindLessonSearchScopeRegionByIdOutputJsoned =
  AsJsonFromDbObject<SqlQueryFindLessonSearchScopeRegionByIdOutputStrict>;

export type SqlQueryFindLessonSearchScopeRegionByIdOutput =
  | SqlQueryFindLessonSearchScopeRegionByIdOutputStrict
  | SqlQueryFindLessonSearchScopeRegionByIdOutputJsoned;

export const castFromDatabaseObject = (
  dbObject: SqlQueryFindLessonSearchScopeRegionByIdOutput,
): HasMetadata<LessonSearchScopeRegion> =>
  new LessonSearchScopeRegion({
    id: asFromDatabase.number(dbObject.id),
    city: dbObject.city,
    province: dbObject.province,
    postal: dbObject.postal,
  }) as HasMetadata<LessonSearchScopeRegion>;
