import { VisualogicContext } from 'visualogic';
import { HasMetadata } from 'type-fns';

import { DatabaseConnection } from '../../../util/database/getDbConnection';
import { LessonSearchScope, LessonSearchScopeRegion } from '../../../domain';
import { sqlQueryUpsertLessonSearchScope } from '../.generated/queryFunctions';
import { asFromDatabase } from '../.generated/casts';
import { lessonSearchScopeRegionDao } from '../lessonSearchScopeRegionDao';

export const sql = `
  -- query_name = upsert_lesson_search_scope
  SELECT
    dgv.id, dgv.uuid
  FROM upsert_lesson_search_scope(
    :regionId,
    :label
  ) as dgv;
`;

export const upsert = async (
  {
    lessonSearchScope,
  }: {
    lessonSearchScope: LessonSearchScope;
  },
  context: { dbConnection: DatabaseConnection } & VisualogicContext,
): Promise<HasMetadata<LessonSearchScope>> => {
  const results = await sqlQueryUpsertLessonSearchScope({
    dbExecute: context.dbConnection.query,
    logDebug: context.log.debug,
    input: {
      regionId: lessonSearchScope.region.id ? lessonSearchScope.region.id : (await lessonSearchScopeRegionDao.upsert({ lessonSearchScopeRegion: lessonSearchScope.region }, context)).id,
      label: lessonSearchScope.label,
    },
  });
  const { id, uuid } = results[0]!; // grab the db generated values
  return new LessonSearchScope({ ...lessonSearchScope, id: asFromDatabase.number(id), uuid }) as HasMetadata<LessonSearchScope>;
};
