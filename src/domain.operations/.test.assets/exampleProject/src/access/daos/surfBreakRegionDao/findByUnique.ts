import { HasMetadata } from 'type-fns';
import { VisualogicContext } from 'visualogic';

import { DatabaseConnection } from '../../../util/database/getDbConnection';
import { SurfBreakRegion } from '../../../domain';
import { sqlQueryFindSurfBreakRegionByUnique } from '../.generated/queryFunctions';
import { castFromDatabaseObject } from './castFromDatabaseObject';

export const sql = `
  -- query_name = find_surf_break_region_by_unique
  SELECT
    surf_break_region.id,
    surf_break_region.city,
    surf_break_region.province,
    surf_break_region.postal
  FROM view_surf_break_region_hydrated AS surf_break_region
  WHERE 1=1
    AND (surf_break_region.city = :city OR (surf_break_region.city IS null AND :city::text IS null))
    AND surf_break_region.province = :province
    AND (surf_break_region.postal = :postal OR (surf_break_region.postal IS null AND :postal::text IS null));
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
): Promise<HasMetadata<SurfBreakRegion> | null> => {
  const results = await sqlQueryFindSurfBreakRegionByUnique({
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
