import { VisualogicContext } from 'visualogic';
import { HasMetadata } from 'type-fns';

import { DatabaseConnection } from '../../../util/database/getDbConnection';
import { ClaimSearchScopeRegion } from '../../../domain';
import { sqlQueryUpsertClaimSearchScopeRegion } from '../.generated/queryFunctions';
import { asFromDatabase } from '../.generated/casts';

export const sql = `
  -- query_name = upsert_claim_search_scope_region
  SELECT
    dgv.id
  FROM upsert_claim_search_scope_region(
    :city,
    :province,
    :postal
  ) as dgv;
`;

export const upsert = async (
  {
    claimSearchScopeRegion,
  }: {
    claimSearchScopeRegion: ClaimSearchScopeRegion;
  },
  context: { dbConnection: DatabaseConnection } & VisualogicContext,
): Promise<HasMetadata<ClaimSearchScopeRegion>> => {
  const results = await sqlQueryUpsertClaimSearchScopeRegion({
    dbExecute: context.dbConnection.query,
    logDebug: context.log.debug,
    input: {
      city: claimSearchScopeRegion.city,
      province: claimSearchScopeRegion.province,
      postal: claimSearchScopeRegion.postal,
    },
  });
  const { id } = results[0]!; // grab the db generated values
  return new ClaimSearchScopeRegion({ ...claimSearchScopeRegion, id: asFromDatabase.number(id) }) as HasMetadata<ClaimSearchScopeRegion>;
};
