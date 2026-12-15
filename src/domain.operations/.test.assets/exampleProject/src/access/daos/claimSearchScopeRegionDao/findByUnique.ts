import { HasMetadata } from 'type-fns';
import { VisualogicContext } from 'visualogic';

import { DatabaseConnection } from '../../../util/database/getDbConnection';
import { ClaimSearchScopeRegion } from '../../../domain';
import { sqlQueryFindClaimSearchScopeRegionByUnique } from '../.generated/queryFunctions';
import { castFromDatabaseObject } from './castFromDatabaseObject';

export const sql = `
  -- query_name = find_claim_search_scope_region_by_unique
  SELECT
    claim_search_scope_region.id,
    claim_search_scope_region.city,
    claim_search_scope_region.province,
    claim_search_scope_region.postal
  FROM view_claim_search_scope_region_hydrated AS claim_search_scope_region
  WHERE 1=1
    AND (claim_search_scope_region.city = :city OR (claim_search_scope_region.city IS null AND :city::text IS null))
    AND claim_search_scope_region.province = :province
    AND (claim_search_scope_region.postal = :postal OR (claim_search_scope_region.postal IS null AND :postal::text IS null));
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
): Promise<HasMetadata<ClaimSearchScopeRegion> | null> => {
  const results = await sqlQueryFindClaimSearchScopeRegionByUnique({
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
