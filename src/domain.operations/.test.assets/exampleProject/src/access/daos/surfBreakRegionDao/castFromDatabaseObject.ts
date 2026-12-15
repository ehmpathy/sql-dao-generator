import { HasMetadata } from 'type-fns';

import { SurfBreakRegion } from '../../../domain';
import { SqlQueryFindSurfBreakRegionByIdOutput as SqlQueryFindSurfBreakRegionByIdOutputStrict } from '../.generated/types';
import type { AsJsonFromDbObject } from '../.generated/casts';
import { asFromDatabase } from '../.generated/casts';

export type { SqlQueryFindSurfBreakRegionByIdOutputStrict };

export type SqlQueryFindSurfBreakRegionByIdOutputJsoned =
  AsJsonFromDbObject<SqlQueryFindSurfBreakRegionByIdOutputStrict>;

export type SqlQueryFindSurfBreakRegionByIdOutput =
  | SqlQueryFindSurfBreakRegionByIdOutputStrict
  | SqlQueryFindSurfBreakRegionByIdOutputJsoned;

export const castFromDatabaseObject = (
  dbObject: SqlQueryFindSurfBreakRegionByIdOutput,
): HasMetadata<SurfBreakRegion> =>
  new SurfBreakRegion({
    id: asFromDatabase.number(dbObject.id),
    city: dbObject.city,
    province: dbObject.province,
    postal: dbObject.postal,
  }) as HasMetadata<SurfBreakRegion>;
