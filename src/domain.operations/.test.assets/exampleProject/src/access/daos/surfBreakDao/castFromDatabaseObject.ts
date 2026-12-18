import { HasMetadata } from 'type-fns';

import { SurfBreak } from '../../../domain';
import { SqlQueryFindSurfBreakByIdOutput as SqlQueryFindSurfBreakByIdOutputStrict } from '../.generated/types';
import { asFromDatabase } from '../.generated/casts';
import { castFromDatabaseObject as castSurfBreakRegionFromDatabaseObject, SqlQueryFindSurfBreakRegionByIdOutputJsoned } from '../surfBreakRegionDao/castFromDatabaseObject';

export type { SqlQueryFindSurfBreakByIdOutputStrict };

export const castFromDatabaseObject = (
  dbObject: SqlQueryFindSurfBreakByIdOutputStrict,
): HasMetadata<SurfBreak> =>
  new SurfBreak({
    id: asFromDatabase.number(dbObject.id),
    uuid: dbObject.uuid,
    region: castSurfBreakRegionFromDatabaseObject(dbObject.region as SqlQueryFindSurfBreakRegionByIdOutputJsoned),
    label: dbObject.label,
  }) as HasMetadata<SurfBreak>;
