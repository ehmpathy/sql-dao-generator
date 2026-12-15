import { HasMetadata } from 'type-fns';
import { VisualogicContext } from 'visualogic';

import { DatabaseConnection } from '../../../util/database/getDbConnection';
import { LessonSearchScope, LessonSearchScopeRegion } from '../../../domain';
import { sqlQueryFindLessonSearchScopeByUnique } from '../.generated/queryFunctions';
import { castFromDatabaseObject } from './castFromDatabaseObject';
import { lessonSearchScopeRegionDao } from '../lessonSearchScopeRegionDao';

export const sql = `
  -- query_name = find_lesson_search_scope_by_unique
  SELECT
    lesson_search_scope.id,
    lesson_search_scope.uuid,
    lesson_search_scope.region,
    lesson_search_scope.label
  FROM view_lesson_search_scope_hydrated AS lesson_search_scope
  JOIN view_lesson_search_scope_current ON lesson_search_scope.id = view_lesson_search_scope_current.id
  WHERE 1=1
    AND view_lesson_search_scope_current.region_id = :regionId;
`;

export const findByUnique = async (
  {
    region,
  }: {
    region: LessonSearchScopeRegion;
  },
  context: { dbConnection: DatabaseConnection } & VisualogicContext,
): Promise<HasMetadata<LessonSearchScope> | null> => {
  const results = await sqlQueryFindLessonSearchScopeByUnique({
    dbExecute: context.dbConnection.query,
    logDebug: context.log.debug,
    input: {
      regionId: region.id ? region.id : ((await lessonSearchScopeRegionDao.findByUnique(region, context))?.id ?? -1),
    },
  });
  const [dbObject, ...moreDbObjects] = results;
  if (moreDbObjects.length) throw new Error('expected only one db object for this query');
  if (!dbObject) return null;
  return castFromDatabaseObject(dbObject);
};
