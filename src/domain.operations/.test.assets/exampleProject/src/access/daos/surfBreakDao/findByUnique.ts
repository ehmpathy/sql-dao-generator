import { HasMetadata } from 'type-fns';
import { VisualogicContext } from 'visualogic';

import { DatabaseConnection } from '../../../util/database/getDbConnection';
import { SurfBreak, SurfBreakRegion } from '../../../domain';
import { sqlQueryFindSurfBreakByUnique } from '../.generated/queryFunctions';
import { castFromDatabaseObject } from './castFromDatabaseObject';
import { surfBreakRegionDao } from '../surfBreakRegionDao';

export const sql = `
  -- query_name = find_surf_break_by_unique
  SELECT
    surf_break.id,
    surf_break.uuid,
    surf_break.region,
    surf_break.label
  FROM view_surf_break_hydrated AS surf_break
  JOIN view_surf_break_current ON surf_break.id = view_surf_break_current.id
  WHERE 1=1
    AND view_surf_break_current.region_id = :regionId;
`;

export const findByUnique = async (
  {
    region,
  }: {
    region: SurfBreakRegion;
  },
  context: { dbConnection: DatabaseConnection } & VisualogicContext,
): Promise<HasMetadata<SurfBreak> | null> => {
  const results = await sqlQueryFindSurfBreakByUnique({
    dbExecute: context.dbConnection.query,
    logDebug: context.log.debug,
    input: {
      regionId: region.id ? region.id : ((await surfBreakRegionDao.findByUnique(region, context))?.id ?? -1),
    },
  });
  const [dbObject, ...moreDbObjects] = results;
  if (moreDbObjects.length) throw new Error('expected only one db object for this query');
  if (!dbObject) return null;
  return castFromDatabaseObject(dbObject);
};
