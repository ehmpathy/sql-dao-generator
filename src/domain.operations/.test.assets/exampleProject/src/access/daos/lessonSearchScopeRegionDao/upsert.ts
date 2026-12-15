import { VisualogicContext } from 'visualogic';
import { HasMetadata } from 'type-fns';

import { DatabaseConnection } from '../../../util/database/getDbConnection';
import { LessonSearchScopeRegion } from '../../../domain';
import { sqlQueryUpsertLessonSearchScopeRegion } from '../.generated/queryFunctions';
import { asFromDatabase } from '../.generated/casts';

export const sql = `
  -- query_name = upsert_lesson_search_scope_region
  SELECT
    dgv.id
  FROM upsert_lesson_search_scope_region(
    :city,
    :province,
    :postal
  ) as dgv;
`;

export const upsert = async (
  {
    lessonSearchScopeRegion,
  }: {
    lessonSearchScopeRegion: LessonSearchScopeRegion;
  },
  context: { dbConnection: DatabaseConnection } & VisualogicContext,
): Promise<HasMetadata<LessonSearchScopeRegion>> => {
  const results = await sqlQueryUpsertLessonSearchScopeRegion({
    dbExecute: context.dbConnection.query,
    logDebug: context.log.debug,
    input: {
      city: lessonSearchScopeRegion.city,
      province: lessonSearchScopeRegion.province,
      postal: lessonSearchScopeRegion.postal,
    },
  });
  const { id } = results[0]!; // grab the db generated values
  return new LessonSearchScopeRegion({ ...lessonSearchScopeRegion, id: asFromDatabase.number(id) }) as HasMetadata<LessonSearchScopeRegion>;
};
