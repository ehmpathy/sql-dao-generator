import { UnexpectedCodePathError } from 'helpful-errors';
import { VisualogicContext } from 'visualogic';
import { Ref, isRefByPrimary, isRefByUnique } from 'domain-objects';
import { HasMetadata } from 'type-fns';

import { SurfBreak } from '../../../domain';
import { DatabaseConnection } from '../../../util/database/getDbConnection';
import { findByUnique } from './findByUnique';
import { findByUuid } from './findByUuid';

export const findByRef = async (
  input: { ref: Ref<typeof SurfBreak> },
  context: { dbConnection: DatabaseConnection } & VisualogicContext,
): Promise<HasMetadata<SurfBreak> | null> => {
  if (isRefByPrimary({ of: SurfBreak })(input.ref))
    return await findByUuid(input.ref, context);
  if (isRefByUnique({ of: SurfBreak })(input.ref))
    return await findByUnique(input.ref, context);
  throw new UnexpectedCodePathError('invalid ref for SurfBreak', { input });
};
