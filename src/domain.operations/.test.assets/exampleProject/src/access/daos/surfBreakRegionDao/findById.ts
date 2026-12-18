import { HasMetadata } from 'type-fns';
import { VisualogicContext } from 'visualogic';

import { DatabaseConnection } from '../../../util/database/getDbConnection';
import { SurfBreakRegion } from '../../../domain';
import { sqlQueryFindSurfBreakRegionById } from '../.generated/queryFunctions';
import { castFromDatabaseObject } from './castFromDatabaseObject';

export const sql = `
  -- query_name = find_surf_break_region_by_id
  SELECT
    surf_break_region.id,
    surf_break_region.city,
    surf_break_region.province,
    surf_break_region.postal
  FROM view_surf_break_region_hydrated AS surf_break_region
  WHERE surf_break_region.id = :id;
`;

export const findById = async (
  {
    id,
  }: {
    id: number;
  },
  context: { dbConnection: DatabaseConnection } & VisualogicContext,
): Promise<HasMetadata<SurfBreakRegion> | null> => {
  const results = await sqlQueryFindSurfBreakRegionById({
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
