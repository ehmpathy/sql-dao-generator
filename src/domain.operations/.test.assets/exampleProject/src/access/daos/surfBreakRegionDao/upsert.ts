import { VisualogicContext } from 'visualogic';
import { HasMetadata } from 'type-fns';

import { DatabaseConnection } from '../../../util/database/getDbConnection';
import { SurfBreakRegion } from '../../../domain';
import { sqlQueryUpsertSurfBreakRegion } from '../.generated/queryFunctions';
import { asFromDatabase } from '../.generated/casts';

export const sql = `
  -- query_name = upsert_surf_break_region
  SELECT
    dgv.id
  FROM upsert_surf_break_region(
    :city,
    :province,
    :postal
  ) as dgv;
`;

export const upsert = async (
  {
    surfBreakRegion,
  }: {
    surfBreakRegion: SurfBreakRegion;
  },
  context: { dbConnection: DatabaseConnection } & VisualogicContext,
): Promise<HasMetadata<SurfBreakRegion>> => {
  const results = await sqlQueryUpsertSurfBreakRegion({
    dbExecute: context.dbConnection.query,
    logDebug: context.log.debug,
    input: {
      city: surfBreakRegion.city,
      province: surfBreakRegion.province,
      postal: surfBreakRegion.postal,
    },
  });
  const { id } = results[0]!; // grab the db generated values
  return new SurfBreakRegion({ ...surfBreakRegion, id: asFromDatabase.number(id) }) as HasMetadata<SurfBreakRegion>;
};
