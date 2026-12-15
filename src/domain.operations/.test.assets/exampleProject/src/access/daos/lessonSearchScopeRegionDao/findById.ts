import { HasMetadata } from 'type-fns';
import { VisualogicContext } from 'visualogic';

import { DatabaseConnection } from '../../../util/database/getDbConnection';
import { LessonSearchScopeRegion } from '../../../domain';
import { sqlQueryFindLessonSearchScopeRegionById } from '../.generated/queryFunctions';
import { castFromDatabaseObject } from './castFromDatabaseObject';

export const sql = `
  -- query_name = find_lesson_search_scope_region_by_id
  SELECT
    lesson_search_scope_region.id,
    lesson_search_scope_region.city,
    lesson_search_scope_region.province,
    lesson_search_scope_region.postal
  FROM view_lesson_search_scope_region_hydrated AS lesson_search_scope_region
  WHERE lesson_search_scope_region.id = :id;
`;

export const findById = async (
  {
    id,
  }: {
    id: number;
  },
  context: { dbConnection: DatabaseConnection } & VisualogicContext,
): Promise<HasMetadata<LessonSearchScopeRegion> | null> => {
  const results = await sqlQueryFindLessonSearchScopeRegionById({
    dbExecute: context.dbConnection.query,
    logDebug: context.log.debug,
    input: {
      id,
    },
  });
  const [dbObject, ...moreDbObjects] = results;
  if (moreDbObjects.length) throw new Error('expected only one db object for this query');
  if (!dbObject) return null;
  return castFromDatabaseObject(dbObject);
};
