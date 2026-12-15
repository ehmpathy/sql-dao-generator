import { HasMetadata } from 'type-fns';
import { VisualogicContext } from 'visualogic';

import { DatabaseConnection } from '../../../util/database/getDbConnection';
import { ClaimSearchScope, ClaimSearchScopeRegion } from '../../../domain';
import { sqlQueryFindClaimSearchScopeByUnique } from '../.generated/queryFunctions';
import { castFromDatabaseObject } from './castFromDatabaseObject';
import { claimSearchScopeRegionDao } from '../claimSearchScopeRegionDao';

export const sql = `
  -- query_name = find_claim_search_scope_by_unique
  SELECT
    claim_search_scope.id,
    claim_search_scope.uuid,
    claim_search_scope.region,
    claim_search_scope.label
  FROM view_claim_search_scope_hydrated AS claim_search_scope
  JOIN view_claim_search_scope_current ON claim_search_scope.id = view_claim_search_scope_current.id
  WHERE 1=1
    AND view_claim_search_scope_current.region_id = :regionId;
`;

export const findByUnique = async (
  {
    region,
  }: {
    region: ClaimSearchScopeRegion;
  },
  context: { dbConnection: DatabaseConnection } & VisualogicContext,
): Promise<HasMetadata<ClaimSearchScope> | null> => {
  const results = await sqlQueryFindClaimSearchScopeByUnique({
    dbExecute: context.dbConnection.query,
    logDebug: context.log.debug,
    input: {
      regionId: region.id ? region.id : ((await claimSearchScopeRegionDao.findByUnique(region, context))?.id ?? -1),
    },
  });
  const [dbObject, ...moreDbObjects] = results;
  if (moreDbObjects.length) throw new Error('expected only one db object for this query');
  if (!dbObject) return null;
  return castFromDatabaseObject(dbObject);
};
