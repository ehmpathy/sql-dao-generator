import { HasMetadata } from 'type-fns';

import { LessonSearchScope } from '../../../domain';
import { SqlQueryFindLessonSearchScopeByIdOutput as SqlQueryFindLessonSearchScopeByIdOutputStrict } from '../.generated/types';
import { asFromDatabase } from '../.generated/casts';
import { castFromDatabaseObject as castLessonSearchScopeRegionFromDatabaseObject, SqlQueryFindLessonSearchScopeRegionByIdOutputJsoned } from '../lessonSearchScopeRegionDao/castFromDatabaseObject';

export type { SqlQueryFindLessonSearchScopeByIdOutputStrict };

export const castFromDatabaseObject = (
  dbObject: SqlQueryFindLessonSearchScopeByIdOutputStrict,
): HasMetadata<LessonSearchScope> =>
  new LessonSearchScope({
    id: asFromDatabase.number(dbObject.id),
    uuid: dbObject.uuid,
    region: castLessonSearchScopeRegionFromDatabaseObject(dbObject.region as SqlQueryFindLessonSearchScopeRegionByIdOutputJsoned),
    label: dbObject.label,
  }) as HasMetadata<LessonSearchScope>;
