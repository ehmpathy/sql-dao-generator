import { HasMetadata } from 'type-fns';

import { ClaimSearchScope } from '../../../domain';
import { SqlQueryFindClaimSearchScopeByIdOutput as SqlQueryFindClaimSearchScopeByIdOutputStrict } from '../.generated/types';
import { asFromDatabase } from '../.generated/casts';
import { castFromDatabaseObject as castClaimSearchScopeRegionFromDatabaseObject, SqlQueryFindClaimSearchScopeRegionByIdOutputJsoned } from '../claimSearchScopeRegionDao/castFromDatabaseObject';

export type { SqlQueryFindClaimSearchScopeByIdOutputStrict };

export const castFromDatabaseObject = (
  dbObject: SqlQueryFindClaimSearchScopeByIdOutputStrict,
): HasMetadata<ClaimSearchScope> =>
  new ClaimSearchScope({
    id: asFromDatabase.number(dbObject.id),
    uuid: dbObject.uuid,
    region: castClaimSearchScopeRegionFromDatabaseObject(dbObject.region as SqlQueryFindClaimSearchScopeRegionByIdOutputJsoned),
    label: dbObject.label,
  }) as HasMetadata<ClaimSearchScope>;
