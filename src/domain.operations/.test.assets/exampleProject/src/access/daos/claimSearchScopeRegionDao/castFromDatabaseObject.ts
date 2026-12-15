import { HasMetadata } from 'type-fns';

import { ClaimSearchScopeRegion } from '../../../domain';
import { SqlQueryFindClaimSearchScopeRegionByIdOutput as SqlQueryFindClaimSearchScopeRegionByIdOutputStrict } from '../.generated/types';
import type { AsJsonFromDbObject } from '../.generated/casts';
import { asFromDatabase } from '../.generated/casts';

export type { SqlQueryFindClaimSearchScopeRegionByIdOutputStrict };

export type SqlQueryFindClaimSearchScopeRegionByIdOutputJsoned =
  AsJsonFromDbObject<SqlQueryFindClaimSearchScopeRegionByIdOutputStrict>;

export type SqlQueryFindClaimSearchScopeRegionByIdOutput =
  | SqlQueryFindClaimSearchScopeRegionByIdOutputStrict
  | SqlQueryFindClaimSearchScopeRegionByIdOutputJsoned;

export const castFromDatabaseObject = (
  dbObject: SqlQueryFindClaimSearchScopeRegionByIdOutput,
): HasMetadata<ClaimSearchScopeRegion> =>
  new ClaimSearchScopeRegion({
    id: asFromDatabase.number(dbObject.id),
    city: dbObject.city,
    province: dbObject.province,
    postal: dbObject.postal,
  }) as HasMetadata<ClaimSearchScopeRegion>;
