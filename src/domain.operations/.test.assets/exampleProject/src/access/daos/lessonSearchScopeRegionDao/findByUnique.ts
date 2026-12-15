import { HasMetadata } from 'type-fns';
import { VisualogicContext } from 'visualogic';

import { DatabaseConnection } from '../../../util/database/getDbConnection';
import { LessonSearchScopeRegion } from '../../../domain';
import { sqlQueryFindLessonSearchScopeRegionByUnique } from '../.generated/queryFunctions';
import { castFromDatabaseObject } from './castFromDatabaseObject';

export const sql = `
  -- query_name = find_lesson_search_scope_region_by_unique
  SELECT
    lesson_search_scope_region.id,
    lesson_search_scope_region.city,
    lesson_search_scope_region.province,
    lesson_search_scope_region.postal
  FROM view_lesson_search_scope_region_hydrated AS lesson_search_scope_region
  WHERE 1=1
    AND (lesson_search_scope_region.city = :city OR (lesson_search_scope_region.city IS null AND :city::text IS null))
    AND lesson_search_scope_region.province = :province
    AND (lesson_search_scope_region.postal = :postal OR (lesson_search_scope_region.postal IS null AND :postal::text IS null));
`;

export const findByUnique = async (
  {
    city,
    province,
    postal,
  }: {
    city: string | null;
    province: string;
    postal: string | null;
  },
  context: { dbConnection: DatabaseConnection } & VisualogicContext,
): Promise<HasMetadata<LessonSearchScopeRegion> | null> => {
  const results = await sqlQueryFindLessonSearchScopeRegionByUnique({
    dbExecute: context.dbConnection.query,
    logDebug: context.log.debug,
    input: {
      city,
      province,
      postal,
    },
  });
  const [dbObject, ...moreDbObjects] = results;
  if (moreDbObjects.length) throw new Error('expected only one db object for this query');
  if (!dbObject) return null;
  return castFromDatabaseObject(dbObject);
};
