import { VisualogicContext } from 'visualogic';
import { HasMetadata } from 'type-fns';

import { DatabaseConnection } from '../../../util/database/getDbConnection';
import { ClaimSearchScope, ClaimSearchScopeRegion } from '../../../domain';
import { sqlQueryUpsertClaimSearchScope } from '../.generated/queryFunctions';
import { asFromDatabase } from '../.generated/casts';
import { claimSearchScopeRegionDao } from '../claimSearchScopeRegionDao';

export const sql = `
  -- query_name = upsert_claim_search_scope
  SELECT
    dgv.id, dgv.uuid
  FROM upsert_claim_search_scope(
    :regionId,
    :label
  ) as dgv;
`;

export const upsert = async (
  {
    claimSearchScope,
  }: {
    claimSearchScope: ClaimSearchScope;
  },
  context: { dbConnection: DatabaseConnection } & VisualogicContext,
): Promise<HasMetadata<ClaimSearchScope>> => {
  const results = await sqlQueryUpsertClaimSearchScope({
    dbExecute: context.dbConnection.query,
    logDebug: context.log.debug,
    input: {
      regionId: claimSearchScope.region.id ? claimSearchScope.region.id : (await claimSearchScopeRegionDao.upsert({ claimSearchScopeRegion: claimSearchScope.region }, context)).id,
      label: claimSearchScope.label,
    },
  });
  const { id, uuid } = results[0]!; // grab the db generated values
  return new ClaimSearchScope({ ...claimSearchScope, id: asFromDatabase.number(id), uuid }) as HasMetadata<ClaimSearchScope>;
};
