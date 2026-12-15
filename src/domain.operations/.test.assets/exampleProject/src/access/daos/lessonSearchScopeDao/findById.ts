import { HasMetadata } from 'type-fns';
import { VisualogicContext } from 'visualogic';

import { DatabaseConnection } from '../../../util/database/getDbConnection';
import { LessonSearchScope } from '../../../domain';
import { sqlQueryFindLessonSearchScopeById } from '../.generated/queryFunctions';
import { castFromDatabaseObject } from './castFromDatabaseObject';

export const sql = `
  -- query_name = find_lesson_search_scope_by_id
  SELECT
    lesson_search_scope.id,
    lesson_search_scope.uuid,
    lesson_search_scope.region,
    lesson_search_scope.label
  FROM view_lesson_search_scope_hydrated AS lesson_search_scope
  WHERE lesson_search_scope.id = :id;
`;

export const findById = async (
  {
    id,
  }: {
    id: number;
  },
  context: { dbConnection: DatabaseConnection } & VisualogicContext,
): Promise<HasMetadata<LessonSearchScope> | null> => {
  const results = await sqlQueryFindLessonSearchScopeById({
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
