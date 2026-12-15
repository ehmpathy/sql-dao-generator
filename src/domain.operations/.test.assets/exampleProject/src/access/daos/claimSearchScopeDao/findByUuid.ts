import { HasMetadata } from 'type-fns';
import { VisualogicContext } from 'visualogic';

import { DatabaseConnection } from '../../../util/database/getDbConnection';
import { ClaimSearchScope } from '../../../domain';
import { sqlQueryFindClaimSearchScopeByUuid } from '../.generated/queryFunctions';
import { castFromDatabaseObject } from './castFromDatabaseObject';

export const sql = `
  -- query_name = find_claim_search_scope_by_uuid
  SELECT
    claim_search_scope.id,
    claim_search_scope.uuid,
    claim_search_scope.region,
    claim_search_scope.label
  FROM view_claim_search_scope_hydrated AS claim_search_scope
  WHERE claim_search_scope.uuid = :uuid;
`;

export const findByUuid = async (
  {
    uuid,
  }: {
    uuid: string;
  },
  context: { dbConnection: DatabaseConnection } & VisualogicContext,
): Promise<HasMetadata<ClaimSearchScope> | null> => {
  const results = await sqlQueryFindClaimSearchScopeByUuid({
    dbExecute: context.dbConnection.query,
    logDebug: context.log.debug,
    input: {
      uuid,
    },
  });
  const [dbObject, ...moreDbObjects] = results;
  if (moreDbObjects.length) throw new Error('expected only one db object for this query');
  if (!dbObject) return null;
  return castFromDatabaseObject(dbObject);
};
