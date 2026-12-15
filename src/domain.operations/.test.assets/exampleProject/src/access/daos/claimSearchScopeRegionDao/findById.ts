import { HasMetadata } from 'type-fns';
import { VisualogicContext } from 'visualogic';

import { DatabaseConnection } from '../../../util/database/getDbConnection';
import { ClaimSearchScopeRegion } from '../../../domain';
import { sqlQueryFindClaimSearchScopeRegionById } from '../.generated/queryFunctions';
import { castFromDatabaseObject } from './castFromDatabaseObject';

export const sql = `
  -- query_name = find_claim_search_scope_region_by_id
  SELECT
    claim_search_scope_region.id,
    claim_search_scope_region.city,
    claim_search_scope_region.province,
    claim_search_scope_region.postal
  FROM view_claim_search_scope_region_hydrated AS claim_search_scope_region
  WHERE claim_search_scope_region.id = :id;
`;

export const findById = async (
  {
    id,
  }: {
    id: number;
  },
  context: { dbConnection: DatabaseConnection } & VisualogicContext,
): Promise<HasMetadata<ClaimSearchScopeRegion> | null> => {
  const results = await sqlQueryFindClaimSearchScopeRegionById({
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
