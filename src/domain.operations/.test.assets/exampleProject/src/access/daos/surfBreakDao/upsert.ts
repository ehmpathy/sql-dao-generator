import { VisualogicContext } from 'visualogic';
import { HasMetadata } from 'type-fns';

import { DatabaseConnection } from '../../../util/database/getDbConnection';
import { SurfBreak, SurfBreakRegion } from '../../../domain';
import { sqlQueryUpsertSurfBreak } from '../.generated/queryFunctions';
import { asFromDatabase } from '../.generated/casts';
import { surfBreakRegionDao } from '../surfBreakRegionDao';

export const sql = `
  -- query_name = upsert_surf_break
  SELECT
    dgv.id, dgv.uuid
  FROM upsert_surf_break(
    :regionId,
    :label
  ) as dgv;
`;

export const upsert = async (
  {
    surfBreak,
  }: {
    surfBreak: SurfBreak;
  },
  context: { dbConnection: DatabaseConnection } & VisualogicContext,
): Promise<HasMetadata<SurfBreak>> => {
  const results = await sqlQueryUpsertSurfBreak({
    dbExecute: context.dbConnection.query,
    logDebug: context.log.debug,
    input: {
      regionId: surfBreak.region.id ? surfBreak.region.id : (await surfBreakRegionDao.upsert({ surfBreakRegion: surfBreak.region }, context)).id,
      label: surfBreak.label,
    },
  });
  const { id, uuid } = results[0]!; // grab the db generated values
  return new SurfBreak({ ...surfBreak, id: asFromDatabase.number(id), uuid }) as HasMetadata<SurfBreak>;
};
